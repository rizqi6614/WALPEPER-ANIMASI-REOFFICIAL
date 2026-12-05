import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAquaMeta, saveAquaMeta } from "@/lib/supabase/user-store";
import { getDemoState, setDemoState } from "@/lib/demo-store";

/**
 * Allows the Owner Admin to manually approve ('paid') or reject ('failed') any transaction.
 */
export async function POST(request: NextRequest) {
  const allowed = await isAdminAuthenticated();
  if (!allowed) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      order_id?: string;
      user_id?: string;
      status?: "paid" | "failed" | "pending";
    };

    if (
      !body.order_id ||
      !body.user_id ||
      (body.status !== "paid" &&
        body.status !== "failed" &&
        body.status !== "pending")
    ) {
      return NextResponse.json(
        { error: "Data pembaruan transaksi tidak lengkap." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();

    if (admin) {
      // 1. Update Postgres table if it exists
      const { data: dbTx } = await admin
        .from("transactions")
        .select("id, type")
        .eq("order_id", body.order_id)
        .maybeSingle();

      if (dbTx) {
        await admin
          .from("transactions")
          .update({
            status: body.status,
            updated_at: new Date().toISOString(),
          })
          .eq("id", dbTx.id);

        if (body.status === "paid" && dbTx.type === "subscription") {
          const nextExpiry = new Date(
            Date.now() + 30 * 24 * 60 * 60 * 1000
          ).toISOString();
          await admin
            .from("profiles")
            .update({
              is_pro: true,
              pro_expires_at: nextExpiry,
              updated_at: new Date().toISOString(),
            })
            .eq("id", body.user_id);
        }
      }

      // 2. Also update Supabase user app_metadata store if present
      const { data: userLookup } = await admin.auth.admin.getUserById(
        body.user_id
      );
      if (userLookup?.user) {
        const meta = getAquaMeta(userLookup.user);
        const list = [...(meta.transactions || [])];
        const target = list.find((t) => t.order_id === body.order_id);

        if (target) {
          target.status = body.status;
          let isPro = Boolean(meta.is_pro);
          let proExpiresAt = meta.pro_expires_at ?? null;

          if (body.status === "paid" && target.type === "subscription") {
            isPro = true;
            proExpiresAt = new Date(
              Date.now() + 30 * 24 * 60 * 60 * 1000
            ).toISOString();
          }

          await saveAquaMeta(admin, userLookup.user, {
            is_pro: isPro,
            pro_expires_at: proExpiresAt,
            transactions: list,
          });
        }
      }

      return NextResponse.json({ ok: true });
    }

    // Local demo mode
    const demo = await getDemoState();
    const tx = demo.transactions.find((t) => t.order_id === body.order_id);
    if (tx) {
      tx.status = body.status;
      if (
        body.status === "paid" &&
        tx.type === "subscription" &&
        demo.profile
      ) {
        demo.profile.is_pro = true;
        demo.profile.pro_expires_at = new Date(
          Date.now() + 30 * 24 * 60 * 60 * 1000
        ).toISOString();
      }
      await setDemoState(demo);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("/api/admin/transactions error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan." },
      { status: 500 }
    );
  }
}
