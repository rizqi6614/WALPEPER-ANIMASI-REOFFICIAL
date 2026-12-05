import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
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

      const { data: profile } = await supabase
        .from("profiles")
        .select("id, full_name, email, avatar_url, is_pro, pro_expires_at")
        .eq("id", user.id)
        .maybeSingle();

      const { data: transactions } = await supabase
        .from("transactions")
        .select("id, order_id, type, theme_id, amount, status, payment_method, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      const txList = (transactions || []).map((tx) => ({
        ...tx,
        theme_title:
          tx.type === "subscription"
            ? "Langganan PRO (30 Hari)"
            : getThemeByIdOrSlug(tx.theme_id || "")?.title || "Tema Satuan",
      }));

      const isProActive = Boolean(
        profile?.is_pro &&
          profile?.pro_expires_at &&
          new Date(profile.pro_expires_at) > new Date()
      );

      const ownedThemeIds = txList
        .filter((tx) => tx.status === "paid" && tx.theme_id)
        .map((tx) => tx.theme_id as string);

      return NextResponse.json({
        authenticated: true,
        mode: "supabase",
        profile: profile || {
          id: user.id,
          full_name:
            (user.user_metadata?.full_name as string) ||
            user.email?.split("@")[0] ||
            "Member AQUAPIXEL",
          email: user.email || "",
          avatar_url: (user.user_metadata?.avatar_url as string) || null,
          is_pro: false,
          pro_expires_at: null,
        },
        isProActive,
        ownedThemeIds,
        transactions: txList,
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
