"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Crown,
  Download,
  Eye,
  Lock,
  LogOut,
  ReceiptText,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  formatRupiah,
  PRO_PRICE,
  SEEDED_THEMES,
  type ThemeItem,
} from "@/lib/themes";
import AquariumCanvas from "@/components/AquariumCanvas";
import ThemePreviewModal from "@/components/ThemePreviewModal";

export default function DashboardPage() {
  const router = useRouter();
  const {
    loading,
    authenticated,
    profile,
    isProActive,
    ownedThemeIds,
    transactions,
    signOut,
    openCheckout,
  } = useAuth();
  const [previewTheme, setPreviewTheme] = useState<ThemeItem | null>(null);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-400">
        Memuat Dashboard Member...
      </div>
    );
  }

  if (!authenticated || !profile) {
    return (
      <div className="bg-dither-subtle flex min-h-[70vh] items-center justify-center px-4">
        <div className="surface-card max-w-md rounded-2xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#38BDF8]/15 text-[#38BDF8]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-white">
            Akses Dashboard Member
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Silakan masuk ke akun AQUAPIXEL kamu untuk melihat status langganan,
            riwayat transaksi, dan mengunduh koleksi file{" "}
            <code className="text-[#3EF2B2]">.html</code>.
          </p>
          <Link
            href="/auth"
            className="btn-mint-glow mt-6 inline-block rounded-full px-6 py-2.5 text-sm font-extrabold"
          >
            Masuk / Daftar
          </Link>
        </div>
      </div>
    );
  }

  const proExpiryText = profile.pro_expires_at
    ? new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(profile.pro_expires_at))
    : null;

  const unlockedThemes = SEEDED_THEMES.filter(
    (t) => t.is_free || isProActive || ownedThemeIds.includes(t.id)
  );

  const initials = (profile.full_name || "AP")
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleDownload = (theme: ThemeItem) => {
    window.location.href = `/api/download/${theme.id}`;
  };

  return (
    <div className="bg-dither-subtle min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Top Profile & Subscription Banner */}
        <div className="surface-card flex flex-col justify-between gap-6 rounded-2xl p-6 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#38BDF8] to-[#6366F1] text-lg font-extrabold text-white shadow-lg">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-extrabold text-white sm:text-2xl">
                  Halo, {profile.full_name}
                </h1>
                {isProActive && proExpiryText ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6366F1] px-3 py-1 text-xs font-bold text-white shadow-md">
                    <Crown className="h-3.5 w-3.5 text-amber-300" />
                    PRO Aktif hingga {proExpiryText}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#1E3A52] bg-[#07131D] px-3 py-1 text-xs font-semibold text-slate-300">
                    Member Gratis
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-400">{profile.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isProActive && (
              <button
                type="button"
                onClick={() =>
                  openCheckout({
                    type: "subscription",
                    title: "Paket Full Akses Semua Tema (PRO)",
                    amount: PRO_PRICE,
                  })
                }
                className="btn-mint-glow inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold"
              >
                <Sparkles className="h-4 w-4" />
                Paket Full PRO — Rp 30.000
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await signOut();
                router.push("/");
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1E3A52] bg-[#07131D] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-rose-400/60 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>

        {/* Koleksi Wallpaper Saya */}
        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-white">
                Koleksi Wallpaper Saya ({unlockedThemes.length})
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Klik satu kali untuk mengunduh file{" "}
                <code className="text-[#3EF2B2]">.html</code> mandiri yang aman
                dan bebas watermark.
              </p>
            </div>
            <Link
              href="/katalog"
              className="text-xs font-bold text-[#38BDF8] hover:text-[#3EF2B2]"
            >
              Lihat Katalog Lengkap →
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {unlockedThemes.map((theme) => (
              <div
                key={theme.id}
                className="surface-card flex flex-col overflow-hidden rounded-2xl"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#1E3A52] bg-[#050E16]">
                  <AquariumCanvas
                    preset={theme.slug}
                    width={240}
                    height={150}
                    interactive={false}
                    dither
                    fishCount={5}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#07131D]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#3EF2B2] backdrop-blur-sm">
                    {theme.is_free
                      ? "GRATIS"
                      : isProActive
                      ? "AKSES PRO"
                      : "DIMILIKI"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {theme.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {theme.category} · {theme.slug}-aquapixel.html
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewTheme(theme)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1E3A52] bg-[#07131D] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#38BDF8]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Pratinjau
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(theme)}
                      className="btn-mint-glow inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Unduh HTML
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Riwayat Transaksi */}
        <section className="mt-12">
          <div className="flex items-center gap-2">
            <ReceiptText className="h-5 w-5 text-[#38BDF8]" />
            <h2 className="text-xl font-extrabold text-white">
              Riwayat Transaksi
            </h2>
          </div>

          <div className="surface-card mt-4 overflow-hidden rounded-2xl">
            {transactions.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                Belum ada riwayat transaksi. Mulai dengan menjelajahi{" "}
                <Link
                  href="/katalog"
                  className="font-semibold text-[#3EF2B2] underline underline-offset-2"
                >
                  Katalog Tema
                </Link>
                .
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-[#1E3A52] bg-[#07131D]/80 text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3.5">Order ID</th>
                      <th className="px-4 py-3.5">Item / Paket</th>
                      <th className="px-4 py-3.5">Metode</th>
                      <th className="px-4 py-3.5">Nominal</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E3A52]/60 text-slate-200">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-[#07131D]/40">
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-300">
                          {tx.order_id}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-white">
                          {tx.theme_title ||
                            (tx.type === "subscription"
                              ? "Langganan PRO (30 Hari)"
                              : "Tema Satuan")}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-bold uppercase text-slate-300">
                          {tx.payment_method === "gopay"
                            ? "GoPay"
                            : tx.payment_method === "dana"
                            ? "DANA"
                            : tx.type === "subscription"
                            ? "DANA / GoPay"
                            : "DANA / GoPay"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-bold text-[#38BDF8]">
                          {formatRupiah(tx.amount)}
                        </td>
                        <td className="px-4 py-3.5">
                          {tx.status === "paid" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" />
                              Berhasil
                            </span>
                          ) : tx.status === "pending" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                              <Clock className="h-3 w-3" />
                              Menunggu
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-300">
                              <XCircle className="h-3 w-3" />
                              Gagal
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-400">
                          {new Intl.DateTimeFormat("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }).format(new Date(tx.created_at))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>

      <ThemePreviewModal
        theme={previewTheme}
        canDownload
        onClose={() => setPreviewTheme(null)}
        onBuy={() => {}}
        onDownload={handleDownload}
      />
    </div>
  );
}
