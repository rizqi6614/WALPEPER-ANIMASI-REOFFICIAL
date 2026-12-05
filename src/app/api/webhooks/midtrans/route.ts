import { NextRequest, NextResponse } from "next/server";
import { verifyMidtransSignature } from "@/lib/midtrans";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

interface MidtransNotification {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as MidtransNotification;

    if (
      !payload.order_id ||
      !payload.status_code ||
      !payload.gross_amount ||
      !payload.signature_key
    ) {
      return NextResponse.json(
        { error: "Payload webhook Midtrans tidak lengkap." },
        { status: 400 }
      );
    }

    const isValid = verifyMidtransSignature({
      order_id: payload.order_id,
      status_code: payload.status_code,
      gross_amount: payload.gross_amount,
      signature_key: payload.signature_key,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: "Signature Midtrans tidak valid." },
        { status: 401 }
      );
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Supabase service role key belum dikonfigurasi." },
        { status: 500 }
      );
    }

    const { data: tx, error: txError } = await admin
      .from("transactions")
      .select("id, user_id, type, theme_id, status")
      .eq("order_id", payload.order_id)
      .maybeSingle();

    if (txError || !tx) {
      return NextResponse.json(
        { error: "Transaksi tidak ditemukan." },
        { status: 404 }
      );
    }

    let nextStatus: "pending" | "paid" | "failed" = "pending";
    const status = payload.transaction_status;

    if (status === "capture") {
      nextStatus = payload.fraud_status === "challenge" ? "pending" : "paid";
    } else if (status === "settlement") {
      nextStatus = "paid";
    } else if (
      status === "cancel" ||
      status === "deny" ||
      status === "expire" ||
      status === "failure"
    ) {
      nextStatus = "failed";
    }

    const { error: updateTxError } = await admin
      .from("transactions")
      .update({
        status: nextStatus,
        payment_method: payload.payment_type || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", tx.id);

    if (updateTxError) {
      console.error("Failed updating transaction:", updateTxError);
      return NextResponse.json(
        { error: "Gagal memperbarui status transaksi." },
        { status: 500 }
      );
    }

    // Unlock PRO subscription for 30 days upon successful payment
    if (nextStatus === "paid" && tx.type === "subscription" && tx.status !== "paid") {
      const { data: existingProfile } = await admin
        .from("profiles")
        .select("pro_expires_at")
        .eq("id", tx.user_id)
        .maybeSingle();

      const now = new Date();
      const currentExpiry = existingProfile?.pro_expires_at
        ? new Date(existingProfile.pro_expires_at)
        : null;
      const baseDate =
        currentExpiry && currentExpiry > now ? currentExpiry : now;
      const nextExpiry = new Date(
        baseDate.getTime() + 30 * 24 * 60 * 60 * 1000
      );

      await admin
        .from("profiles")
        .update({
          is_pro: true,
          pro_expires_at: nextExpiry.toISOString(),
          updated_at: now.toISOString(),
        })
        .eq("id", tx.user_id);
    }

    return NextResponse.json({
      received: true,
      order_id: payload.order_id,
      status: nextStatus,
    });
  } catch (err) {
    console.error("Midtrans webhook error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada webhook Midtrans." },
      { status: 500 }
    );
  }
}
