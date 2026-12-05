import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAquaMeta, isProMetaActive } from "@/lib/supabase/user-store";
import { getDemoState } from "@/lib/demo-store";
import { getThemeByIdOrSlug } from "@/lib/themes";

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();

    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return NextResponse.json({
          authenticated: false,
          mode: "supabase",
          profile: null,
          isProActive: false,
          ownedThemeIds: [],
          transactions: [],
        });
      }

      // Fetch fresh user from admin client when available so app_metadata updates are instant
      const admin = createAdminSupabaseClient();
      const freshUser = admin
        ? (await admin.auth.admin.getUserById(user.id)).data?.user || user
        : user;
      const meta = getAquaMeta(freshUser);

      const { data: profile } = await supabase
        .from("profiles")
        .select("id, full_name, email, avatar_url, is_pro, pro_expires_at")
        .eq("id", user.id)
        .maybeSingle();

      const { data: dbTransactions } = await supabase
        .from("transactions")
        .select(
          "id, order_id, type, theme_id, amount, status, payment_method, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      const dbTxList = (dbTransactions || []).map((tx) => ({
        ...tx,
        theme_title:
          tx.type === "subscription"
            ? "Paket Full Akses Semua Tema (PRO)"
            : getThemeByIdOrSlug(tx.theme_id || "")?.title || "Tema Satuan",
      }));

      // Merge Postgres transactions + app_metadata fallback transactions (deduplicated by order_id)
      const seenOrders = new Set(dbTxList.map((t) => t.order_id));
      const mergedTxList = [
        ...dbTxList,
        ...(meta.transactions || []).filter((t) => !seenOrders.has(t.order_id)),
      ].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      const dbProActive = Boolean(
        profile?.is_pro &&
          profile?.pro_expires_at &&
          new Date(profile.pro_expires_at) > new Date()
      );
      const metaProActive = isProMetaActive(meta);
      const isProActive = dbProActive || metaProActive;
      const effectiveExpiry = dbProActive
        ? profile?.pro_expires_at
        : metaProActive
        ? meta.pro_expires_at
        : profile?.pro_expires_at || meta.pro_expires_at || null;

      const ownedThemeIds = Array.from(
        new Set(
          mergedTxList
            .filter((tx) => tx.status === "paid" && tx.theme_id)
            .map((tx) => tx.theme_id as string)
        )
      );

      return NextResponse.json({
        authenticated: true,
        mode: "supabase",
        profile: {
          id: user.id,
          full_name:
            profile?.full_name ||
            (user.user_metadata?.full_name as string) ||
            user.email?.split("@")[0] ||
            "Member AQUAPIXEL",
          email: profile?.email || user.email || "",
          avatar_url:
            profile?.avatar_url ||
            (user.user_metadata?.avatar_url as string) ||
            null,
          is_pro: isProActive,
          pro_expires_at: effectiveExpiry,
        },
        isProActive,
        ownedThemeIds,
        transactions: mergedTxList,
      });
    }

    // Local preview mode
    const demo = await getDemoState();
    if (!demo.profile) {
      return NextResponse.json({
        authenticated: false,
        mode: "demo",
        profile: null,
        isProActive: false,
        ownedThemeIds: [],
        transactions: [],
      });
    }

    const isProActive = Boolean(
      demo.profile.is_pro &&
        demo.profile.pro_expires_at &&
        new Date(demo.profile.pro_expires_at) > new Date()
    );

    const ownedThemeIds = demo.transactions
      .filter((tx) => tx.status === "paid" && tx.theme_id)
      .map((tx) => tx.theme_id as string);

    return NextResponse.json({
      authenticated: true,
      mode: "demo",
      profile: demo.profile,
      isProActive,
      ownedThemeIds,
      transactions: demo.transactions,
    });
  } catch (err) {
    console.error("/api/me error:", err);
    return NextResponse.json(
      { error: "Gagal memuat data akun." },
      { status: 500 }
    );
  }
}
