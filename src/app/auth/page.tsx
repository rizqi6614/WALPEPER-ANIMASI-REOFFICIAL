"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import PixelGoldfishIcon from "@/components/PixelGoldfishIcon";

export default function AuthPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const supabaseReady = isSupabaseConfigured();

  const [tab, setTab] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [googleEnabled, setGoogleEnabled] = useState<boolean>(!supabaseReady);
  const [checkingProviders, setCheckingProviders] = useState<boolean>(
    supabaseReady
  );

  // Detect whether Google OAuth provider is enabled in Supabase so users never hit raw 400 JSON error
  useEffect(() => {
    if (!supabaseReady) return;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return;

    let cancelled = false;
    fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: key },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        setGoogleEnabled(Boolean(data?.external?.google));
      })
      .catch(() => {
        if (!cancelled) setGoogleEnabled(false);
      })
      .finally(() => {
        if (!cancelled) setCheckingProviders(false);
      });

    return () => {
      cancelled = true;
    };
  }, [supabaseReady]);

  const translateAuthError = (msg: string): string => {
    const lower = msg.toLowerCase();
    if (lower.includes("invalid login credentials")) {
      return "Email atau kata sandi salah. Jika belum punya akun, klik tab Daftar Akun terlebih dahulu.";
    }
    if (lower.includes("email not confirmed")) {
      return "Email kamu belum dikonfirmasi. Cek inbox/spam email kamu, atau matikan 'Confirm email' di Supabase → Authentication → Providers → Email.";
    }
    if (lower.includes("user already registered")) {
      return "Email ini sudah terdaftar. Silakan masuk melalui tab Masuk.";
    }
    if (lower.includes("provider is not enabled")) {
      return "Login Google belum diaktifkan di Dashboard Supabase. Gunakan Email & Kata Sandi di bawah.";
    }
    if (lower.includes("is invalid") && lower.includes("email")) {
      return "Supabase menolak email contoh/singkat ini saat mode konfirmasi email aktif. Coba gunakan email pribadi lain (misal nama+angka@gmail.com) atau matikan 'Confirm email' di Supabase → Authentication → Providers → Email.";
    }
    return msg;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);

    try {
      const supabase = createClient();

      if (supabase) {
        if (tab === "login") {
          const normalizedEmail = email.trim().toLowerCase();

          // Allow owner admin to also sign in smoothly from /auth and jump straight to /admin
          const adminCheck = await fetch("/api/admin/auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: normalizedEmail, password }),
          });
          if (adminCheck.ok) {
            router.push("/admin");
            router.refresh();
            return;
          }

          const { error: signInErr } = await supabase.auth.signInWithPassword({
            email: normalizedEmail,
            password,
          });
          if (signInErr) {
            setError(translateAuthError(signInErr.message));
            setSubmitting(false);
            return;
          }
          await refreshUser();
          router.push("/dashboard");
          router.refresh();
          return;
        } else {
          const normalizedEmail = email.trim().toLowerCase();
          const displayName = (
            fullName || normalizedEmail.split("@")[0]
          ).trim();

          // 1. Try server-side admin registration first (instant confirmation, avoids SMTP bounce rejections)
          const regRes = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: normalizedEmail,
              password,
              fullName: displayName,
            }),
          });
          const regData = await regRes.json();

          if (!regRes.ok) {
            setError(
              translateAuthError(regData.error || "Gagal mendaftarkan akun.")
            );
            setSubmitting(false);
            return;
          }

          if (regData.ok) {
            // Immediately sign in the newly created & confirmed user
            const { error: autoLoginErr } =
              await supabase.auth.signInWithPassword({
                email: normalizedEmail,
                password,
              });
            if (autoLoginErr) {
              setInfo(
                "Akun berhasil dibuat! Silakan masuk melalui tab Masuk."
              );
              setTab("login");
              setSubmitting(false);
              return;
            }
            await refreshUser();
            router.push("/dashboard");
            router.refresh();
            return;
          }

          // 2. Fallback to standard client signUp if SUPABASE_SERVICE_ROLE_KEY is not configured
          const { data: signUpData, error: signUpErr } =
            await supabase.auth.signUp({
              email: normalizedEmail,
              password,
              options: {
                data: { full_name: displayName },
                emailRedirectTo: `${window.location.origin}/auth/callback`,
              },
            });
          if (signUpErr) {
            setError(translateAuthError(signUpErr.message));
            setSubmitting(false);
            return;
          }

          if (signUpData.session) {
            await refreshUser();
            router.push("/dashboard");
            router.refresh();
            return;
          }

          setInfo(
            "Pendaftaran berhasil! Cek inbox/spam email kamu untuk klik tautan konfirmasi, lalu masuk kembali."
          );
          setSubmitting(false);
          return;
        }
      }

      // Local preview mode fallback (when Supabase env vars are not configured)
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          email: email || "demo@aquapixel.id",
          full_name: fullName || email.split("@")[0] || "Member AQUAPIXEL",
        }),
      });
      if (!res.ok) {
        setError("Gagal memulai sesi lokal.");
        setSubmitting(false);
        return;
      }
      await refreshUser();
      router.push("/dashboard");
    } catch {
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    const supabase = createClient();
    if (!supabase) {
      setSubmitting(true);
      await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          email: "google.member@aquapixel.id",
          full_name: "Aqua Enthusiast",
        }),
      });
      await refreshUser();
      router.push("/dashboard");
      return;
    }

    if (!googleEnabled) {
      setError(
        "Login dengan Google belum diaktifkan di Supabase Dashboard (Authentication → Providers → Google). Silakan gunakan formulir Email & Kata Sandi di bawah!"
      );
      return;
    }

    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (oauthErr) {
      setError(translateAuthError(oauthErr.message));
    }
  };

  return (
    <div className="bg-dither-subtle flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12">
      <div className="surface-card w-full max-w-md rounded-2xl p-7">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#1E3A52] bg-[#07131D]">
            <PixelGoldfishIcon className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-white">
            {tab === "login" ? "Masuk ke AQUAPIXEL" : "Buat Akun Baru"}
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Kelola koleksi wallpaper .html dan status Paket Full PRO milikmu.
          </p>
        </div>

        {!supabaseReady && (
          <div className="mt-5 rounded-xl border border-[#38BDF8]/35 bg-[#38BDF8]/10 p-3 text-xs text-slate-200">
            <div className="flex items-center gap-1.5 font-bold text-[#38BDF8]">
              <Sparkles className="h-3.5 w-3.5" />
              Mode Preview Lokal Aktif
            </div>
            <p className="mt-1 text-slate-300">
              Kamu bisa langsung masuk dengan email apa saja untuk mencoba
              checkout DANA/GoPay, dashboard, dan unduh file <code>.html</code>.
            </p>
          </div>
        )}

        {/* Tabs */}
        <div className="mt-5 grid grid-cols-2 rounded-xl border border-[#1E3A52] bg-[#07131D] p-1">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setError(null);
            }}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              tab === "login"
                ? "bg-[#0E2030] text-[#3EF2B2]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setError(null);
            }}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              tab === "register"
                ? "bg-[#0E2030] text-[#3EF2B2]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Daftar Akun
          </button>
        </div>

        {/* Google OAuth Button (Only active when enabled in Supabase or local preview) */}
        {!checkingProviders && googleEnabled && (
          <>
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#1E3A52] bg-[#07131D] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#38BDF8] hover:bg-[#0E2030]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              Masuk dengan Google
            </button>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#1E3A52]" />
              <span className="text-[11px] uppercase tracking-wider text-slate-500">
                atau email
              </span>
              <div className="h-px flex-1 bg-[#1E3A52]" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {tab === "register" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rizqi Maulana"
                  className="w-full rounded-xl border border-[#1E3A52] bg-[#07131D] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-[#38BDF8]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kamu@email.com"
                className="w-full rounded-xl border border-[#1E3A52] bg-[#07131D] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-[#38BDF8]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required={supabaseReady}
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-xl border border-[#1E3A52] bg-[#07131D] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-[#38BDF8]"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="rounded-xl border border-[#3EF2B2]/40 bg-[#3EF2B2]/10 p-3 text-xs text-[#3EF2B2]">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-mint-glow flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {tab === "login" ? "Masuk Sekarang" : "Daftar Akun Gratis"}
          </button>
        </form>
      </div>
    </div>
  );
}
