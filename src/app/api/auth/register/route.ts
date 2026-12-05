import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      fullName?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const fullName = (body.fullName || email.split("@")[0] || "Member AQUAPIXEL").trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Format email tidak valid." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Kata sandi minimal 6 karakter." },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json(
        { fallbackToClient: true },
        { status: 200 }
      );
    }

    // Create user via Supabase Admin API with email_confirm: true
    // This bypasses built-in SMTP bounce blocks (e.g. dani@gmail.com) and 2-email/hr limits
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
        return NextResponse.json(
          {
            error:
              "Email ini sudah terdaftar. Silakan masuk melalui tab Masuk.",
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    // Best-effort profile upsert (succeeds cleanly even if profiles trigger already ran or table not yet created)
    if (data.user) {
      await admin
        .from("profiles")
        .upsert(
          {
            id: data.user.id,
            full_name: fullName,
            email,
          },
          { onConflict: "id" }
        )
        .then(() => {});
    }

    return NextResponse.json({
      ok: true,
      userId: data.user?.id,
    });
  } catch (err) {
    console.error("Register API error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mendaftarkan akun." },
      { status: 500 }
    );
  }
}
