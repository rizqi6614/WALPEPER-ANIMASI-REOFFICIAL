import { NextRequest, NextResponse } from "next/server";
import {
  clearAdminSession,
  createAdminSession,
  getAdminCredentials,
  isAdminAuthenticated,
  verifyAdminCredentials,
} from "@/lib/admin-auth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  const creds = getAdminCredentials();
  return NextResponse.json({
    authenticated,
    admin: authenticated
      ? { email: creds.email, name: creds.name }
      : null,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = body.email || "";
    const password = body.password || "";

    if (!verifyAdminCredentials(email, password)) {
      return NextResponse.json(
        { error: "Email atau kata sandi admin salah." },
        { status: 401 }
      );
    }

    await createAdminSession();
    const creds = getAdminCredentials();
    return NextResponse.json({
      ok: true,
      admin: { email: creds.email, name: creds.name },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses login admin." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  await clearAdminSession();
  return NextResponse.json({ ok: true });
}
