import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAquaMeta, saveAquaMeta } from "@/lib/supabase/user-store";
import { getDemoState, setDemoState } from "@/lib/demo-store";
import { isMidtransConfigured } from "@/lib/midtrans";

/**
 * Confirms manual DANA / GoPay transfer for the authenticated owner of an order
 * when Midtrans auto-webhook is not configured.
 * Supports both Postgres tables AND zero-SQL Supabase app_metadata storage!
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      order_id?: string;
      payment_method?: "dana" | "gopay";
    };

    if (!body.order_id) {
      return NextResponse.json(
        { error: "order_id wajib diisi." },
        { status: 400 }
      );
    }

    const paymentMethod = body.payment_method === "gopay" ? "gopay" : "dana";
    const supabase = await createServerSupabaseClient();

    if (supabase) {
      if (isMidtransConfigured()) {
        return NextResponse.json(
          {
            error:
              "Konfirmasi pembayaran ditangani otomatis oleh webhook Midtrans.",
          },
          { status: 400 }
        );
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return NextResponse.json(
          { error: "Silakan masuk terlebih dahulu." },
          { status: 401 }
        );
      }

      const admin = createAdminSupabaseClient();
      const db = admin || supabase;

      // 1. Try Postgres transactions table first
      const { data: tx, error: txErr } = await db
        .from("transactions")
        .select("id, user_id, type, theme_id, status")
        .eq("order_id", body.order_id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (!txErr && tx) {
        await db
          .from("transactions")
          .update({
            status: "paid",
            payment_method: paymentMethod,
            updated_at: new Date().toISOString(),
          })
          .eq("id", tx.id);

        if (tx.type === "subscription") {
          const { data: existingProfile } = await db
            .from("profiles")
            .select("pro_expires_at")
            .eq("id", user.id)
            .maybeSingle();

          const now = new Date();
          const existing = existingProfile?.pro_expires_at
            ? new Date(existingProfile.pro_expires_at)
            : null;
          const base = existing && existing > now ? existing : now;

          await db
            .from("profiles")
            .update({
              is_pro: true,
              pro_expires_at: new Date(
                base.getTime() + 30 * 24 * 60 * 60 * 1000
              ).toISOString(),
              updated_at: now.toISOString(),
            })
            .eq("id", user.id);
        }

        return NextResponse.json({ ok: true, order_id: body.order_id });
      }

      // 2. Fallback: confirm transaction stored in server-side Supabase user app_metadata
      if (admin) {
        // Fetch fresh user from admin API so app_metadata is always up-to-date
        const { data: fresh } = await admin.auth.admin.getUserById(user.id);
        const targetUser = fresh?.user || user;
        const meta = getAquaMeta(targetUser);
        const list = [...(meta.transactions || [])];
        const found = list.find((item) => item.order_id === body.order_id);

        if (!found) {
          return NextResponse.json(
            { error: "Pesanan tidak ditemukan." },
            { status: 404 }
          );
        }

        found.status = "paid";
        found.payment_method = paymentMethod;

        let isPro = Boolean(meta.is_pro);
        let proExpiresAt = meta.pro_expires_at ?? null;

        if (found.type === "subscription") {
          const now = new Date();
          const existing = proExpiresAt ? new Date(proExpiresAt) : null;
          const base = existing && existing > now ? existing : now;
          isPro = true;
          proExpiresAt = new Date(
            base.getTime() + 30 * 24 * 60 * 60 * 1000
          ).toISOString();
        }

        const saved = await saveAquaMeta(admin, targetUser, {
          is_pro: isPro,
          pro_expires_at: proExpiresAt,
          transactions: list,
        });

        if (!saved) {
          return NextResponse.json(
            { error: "Gagal menyimpan status pembayaran ke Supabase." },
            { status: 500 }
          );
        }

        return NextResponse.json({ ok: true, order_id: body.order_id });
      }

      return NextResponse.json(
        { error: "Transaksi tidak ditemukan di database." },
        { status: 404 }
      );
    }

    // Local preview fallback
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
    tx.payment_method = paymentMethod;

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
    return NextResponse.json({ ok: true, order_id: body.order_id });
  } catch (err) {
    console.error("Confirm payment error:", err);
    return NextResponse.json(
      { error: "Gagal mengonfirmasi pembayaran." },
      { status: 500 }
    );
  }
}
