import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAquaMeta, isProMetaActive } from "@/lib/supabase/user-store";
import { getThemeByIdOrSlug, type ScenePreset } from "@/lib/themes";
import { generateStandaloneWallpaperHTML } from "@/lib/wallpaper-generator";
import { getDemoState } from "@/lib/demo-store";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ themeId: string }> }
) {
  try {
    const { themeId } = await context.params;
    const supabase = await createServerSupabaseClient();

    let theme = getThemeByIdOrSlug(themeId);
    let storageFilePath = theme?.storage_file_path;

    if (supabase) {
      const { data: dbTheme } = await supabase
        .from("themes")
        .select("*")
        .or(`id.eq.${themeId},slug.eq.${themeId}`)
        .maybeSingle();

      if (dbTheme) {
        theme = {
          id: dbTheme.id,
          title: dbTheme.title,
          slug: dbTheme.slug as ScenePreset,
          category: dbTheme.category,
          description: dbTheme.description,
          price: dbTheme.price,
          is_pro_only: dbTheme.is_pro_only,
          is_free: dbTheme.is_free,
          badge_type: dbTheme.is_free
            ? "GRATIS"
            : dbTheme.is_pro_only
            ? "PRO"
            : "SINGLE",
          thumbnail_url: dbTheme.thumbnail_url,
          storage_file_path: dbTheme.storage_file_path,
          resolution: "480x270 Pixel Crisp (4K Ready)",
          file_size_kb: 32,
          accent_color: "#3EF2B2",
          highlights: [],
        };
        storageFilePath = dbTheme.storage_file_path;
      }
    }

    if (!theme) {
      return NextResponse.json(
        { error: "Tema wallpaper tidak ditemukan." },
        { status: 404 }
      );
    }

    let isAuthorized = Boolean(theme.is_free);

    if (!isAuthorized) {
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          return NextResponse.json(
            { error: "Silakan masuk untuk mengunduh tema berbayar ini." },
            { status: 401 }
          );
        }

        // Check server-side Supabase app_metadata fallback first
        const adminForAuth = createAdminSupabaseClient();
        const freshUser = adminForAuth
          ? (await adminForAuth.auth.admin.getUserById(user.id)).data?.user ||
            user
          : user;
        const meta = getAquaMeta(freshUser);
        const ownsInMeta = (meta.transactions || []).some(
          (tx) => tx.status === "paid" && tx.theme_id === theme!.id
        );

        if (isProMetaActive(meta) || ownsInMeta) {
          isAuthorized = true;
        }

        // Also check Postgres profiles & transactions tables
        if (!isAuthorized) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("is_pro, pro_expires_at")
            .eq("id", user.id)
            .maybeSingle();

          const hasActivePro = Boolean(
            profile?.is_pro &&
              profile?.pro_expires_at &&
              new Date(profile.pro_expires_at) > new Date()
          );

          if (hasActivePro) {
            isAuthorized = true;
          } else {
            const { data: paidTx } = await supabase
              .from("transactions")
              .select("id")
              .eq("user_id", user.id)
              .eq("theme_id", theme.id)
              .eq("status", "paid")
              .limit(1)
              .maybeSingle();

            if (paidTx) {
              isAuthorized = true;
            }
          }
        }
      } else {
        // Local preview mode verification via signed demo session cookie
        const demo = await getDemoState();
        if (demo.profile) {
          const hasActivePro = Boolean(
            demo.profile.is_pro &&
              demo.profile.pro_expires_at &&
              new Date(demo.profile.pro_expires_at) > new Date()
          );
          const ownsTheme = demo.transactions.some(
            (tx) => tx.status === "paid" && tx.theme_id === theme!.id
          );
          if (hasActivePro || ownsTheme) {
            isAuthorized = true;
          }
        }
      }
    }

    if (!isAuthorized) {
      return NextResponse.json(
        {
          error:
            "Akses ditolak. Beli tema ini atau aktifkan Langganan PRO untuk mengunduh file HTML.",
        },
        { status: 403 }
      );
    }

    const filename = `${theme.slug}-aquapixel.html`;

    // 1. Try generating a short-lived signed URL from Supabase private 'wallpapers' bucket
    const admin = createAdminSupabaseClient();
    if (admin && storageFilePath) {
      const { data: signed, error: signErr } = await admin.storage
        .from("wallpapers")
        .createSignedUrl(storageFilePath, 60, { download: filename });

      if (!signErr && signed?.signedUrl) {
        return NextResponse.redirect(signed.signedUrl);
      }
    }

    // 2. Built-in self-contained standalone HTML5 generator (guarantees instant working download)
    const htmlContent = generateStandaloneWallpaperHTML({
      themeName: theme.title,
      preset: theme.slug,
    });

    return new NextResponse(htmlContent, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Download error:", err);
    return NextResponse.json(
      { error: "Gagal menyiapkan unduhan file HTML." },
      { status: 500 }
    );
  }
}
