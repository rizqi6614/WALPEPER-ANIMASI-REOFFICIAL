import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAquaMeta, saveAquaMeta } from "@/lib/supabase/user-store";
import { createMidtransSnapTransaction } from "@/lib/midtrans";
import { getThemeByIdOrSlug, PRO_PRICE, SINGLE_PRICE } from "@/lib/themes";
import { getDemoState, setDemoState } from "@/lib/demo-store";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      type?: "single" | "subscription";
      themeId?: string;
      paymentMethod?: "dana" | "gopay";
    };

    const checkoutType = body.type;
    const paymentMethod = body.paymentMethod === "gopay" ? "gopay" : "dana";
    if (checkoutType !== "single" && checkoutType !== "subscription") {
      return NextResponse.json(
        { error: "Tipe transaksi tidak valid." },
        { status: 400 }
      );
    }

    let amount = PRO_PRICE;
    let itemName = "Paket Full Akses Semua Tema (PRO)";
    let itemId = "PRO-MONTHLY";
    let resolvedThemeId: string | null = null;

    if (checkoutType === "single") {
      if (!body.themeId) {
        return NextResponse.json(
          { error: "themeId wajib diisi untuk pembelian satuan." },
          { status: 400 }
        );
      }
      const theme = getThemeByIdOrSlug(body.themeId);
      if (!theme) {
        return NextResponse.json(
          { error: "Tema tidak ditemukan." },
          { status: 404 }
        );
      }
      if (theme.is_free) {
        return NextResponse.json(
          { error: "Tema ini gratis dan bisa langsung diunduh." },
          { status: 400 }
        );
      }
      amount = theme.price > 0 ? theme.price : SINGLE_PRICE;
      itemName = `Tema HTML: ${theme.title}`;
      itemId = theme.slug;
      resolvedThemeId = theme.id;
    }

    const orderId = `AQP-${checkoutType === "subscription" ? "PRO" : "THM"}-${Date.now()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const supabase = await createServerSupabaseClient();

    // Production path: Supabase Auth + Database (with automatic app_metadata fallback if SQL tables aren't created yet)
    if (supabase) {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        return NextResponse.json(
          { error: "Silakan masuk terlebih dahulu untuk melanjutkan pembayaran." },
          { status: 401 }
        );
      }

      const customerName =
        (user.user_metadata?.full_name as string) ||
        user.email?.split("@")[0] ||
        "Member AQUAPIXEL";
      const customerEmail = user.email || "member@aquapixel.id";

      const snap = await createMidtransSnapTransaction({
        orderId,
        amount,
        itemName,
        itemId,
        customerName,
        customerEmail,
      });

      const admin = createAdminSupabaseClient();
      const db = admin || supabase;

      // Ensure profile row exists if table exists
      await db
        .from("profiles")
        .upsert(
          { id: user.id, full_name: customerName, email: customerEmail },
          { onConflict: "id" }
        )
        .then(() => {});

      const { error: insertError } = await db.from("transactions").insert({
        user_id: user.id,
        order_id: orderId,
        type: checkoutType,
        theme_id: resolvedThemeId,
        amount,
        status: "pending",
        snap_token: snap.token,
        payment_method: paymentMethod,
      });

      // Fallback cleanly to server-controlled Supabase user app_metadata when SQL tables haven't been run yet
      if (insertError) {
        if (admin) {
          const meta = getAquaMeta(user);
          const nextTransactions = [
            {
              id: crypto.randomUUID(),
              order_id: orderId,
              type: checkoutType,
              theme_id: resolvedThemeId,
              theme_title: itemName,
              amount,
              status: "pending" as const,
              payment_method: paymentMethod,
              created_at: new Date().toISOString(),
            },
            ...(meta.transactions || []),
          ];
          const saved = await saveAquaMeta(admin, user, {
            ...meta,
            transactions: nextTransactions,
          });
          if (!saved) {
            return NextResponse.json(
              { error: "Gagal menyimpan pesanan ke Supabase." },
              { status: 500 }
            );
          }
        } else {
          console.error("Failed to insert transaction:", insertError);
          return NextResponse.json(
            {
              error:
                "Tabel database Supabase belum dibuat dan SUPABASE_SERVICE_ROLE_KEY belum diatur.",
            },
            { status: 500 }
          );
        }
      }

      return NextResponse.json({
        order_id: orderId,
        amount,
        item_name: itemName,
        type: checkoutType,
        theme_id: resolvedThemeId,
        token: snap.token,
        redirect_url: snap.redirect_url,
        mode: snap.mode,
      });
    }

    // Local preview fallback path (when Supabase env vars are not yet configured)
    const demo = await getDemoState();
    if (!demo.profile) {
      return NextResponse.json(
        { error: "Silakan masuk terlebih dahulu untuk melanjutkan pembayaran." },
        { status: 401 }
      );
    }

    const snap = await createMidtransSnapTransaction({
      orderId,
      amount,
      itemName,
      itemId,
      customerName: demo.profile.full_name,
      customerEmail: demo.profile.email,
    });

    demo.transactions.unshift({
      id: crypto.randomUUID(),
      user_id: demo.profile.id,
      order_id: orderId,
      type: checkoutType,
      theme_id: resolvedThemeId,
      theme_title: itemName,
      amount,
      status: "pending",
      payment_method: paymentMethod,
      created_at: new Date().toISOString(),
    });
    await setDemoState(demo);

    return NextResponse.json({
      order_id: orderId,
      amount,
      item_name: itemName,
      type: checkoutType,
      theme_id: resolvedThemeId,
      token: snap.token,
      redirect_url: snap.redirect_url,
      mode: snap.mode,
    });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses pembayaran." },
      { status: 500 }
    );
  }
}
