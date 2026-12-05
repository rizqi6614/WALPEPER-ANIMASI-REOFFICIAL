import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { clearDemoState, getDemoState, setDemoState } from "@/lib/demo-store";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (isSupabaseServerConfigured()) {
    return NextResponse.json(
      { error: "Mode demo dinonaktifkan saat Supabase aktif." },
      { status: 400 }
    );
  }

  const body = (await request.json()) as {
    action: "login" | "logout" | "confirm_payment";
    email?: string;
    full_name?: string;
    order_id?: string;
    payment_method?: string;
  };

  if (body.action === "logout") {
    await clearDemoState();
    return NextResponse.json({ ok: true });
  }

  if (body.action === "login") {
    const email = (body.email || "demo@aquapixel.id").trim().toLowerCase();
    const fullName =
      (body.full_name || email.split("@")[0] || "Member AQUAPIXEL").trim();
    const current = await getDemoState();
    await setDemoState({
      profile: {
        id: current.profile?.id || crypto.randomUUID(),
        full_name: fullName,
        email,
        is_pro: current.profile?.is_pro || false,
        pro_expires_at: current.profile?.pro_expires_at || null,
      },
      transactions: current.transactions,
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "confirm_payment" && body.order_id) {
    const state = await getDemoState();
    if (!state.profile) {
      return NextResponse.json({ error: "Belum login." }, { status: 401 });
    }

    const tx = state.transactions.find((t) => t.order_id === body.order_id);
    if (!tx) {
      return NextResponse.json(
        { error: "Order tidak ditemukan." },
        { status: 404 }
      );
    }

    tx.status = "paid";
    tx.payment_method = body.payment_method || "dana";

    if (tx.type === "subscription") {
      const now = new Date();
      const existing = state.profile.pro_expires_at
        ? new Date(state.profile.pro_expires_at)
        : null;
      const base = existing && existing > now ? existing : now;
      state.profile.is_pro = true;
      state.profile.pro_expires_at = new Date(
        base.getTime() + 30 * 24 * 60 * 60 * 1000
      ).toISOString();
    }

    await setDemoState(state);
    return NextResponse.json({ ok: true, transaction: tx });
  }

  return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
}
