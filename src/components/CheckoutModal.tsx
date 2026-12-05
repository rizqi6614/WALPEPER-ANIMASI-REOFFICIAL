"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Copy,
  LayoutDashboard,
  Loader2,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { formatRupiah, PAYMENT_INFO } from "@/lib/themes";

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks?: {
          onSuccess?: () => void;
          onPending?: () => void;
          onError?: () => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

export default function CheckoutModal() {
  const router = useRouter();
  const {
    authenticated,
    profile,
    checkoutTarget,
    closeCheckout,
    refreshUser,
  } = useAuth();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<"dana" | "gopay">(
    "dana"
  );
  const [copied, setCopied] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<{
    order_id: string;
    token: string;
  } | null>(null);
  const [hasSentWaProof, setHasSentWaProof] = useState(false);
  const [paidSuccess, setPaidSuccess] = useState(false);

  if (!checkoutTarget) return null;

  const handleClose = () => {
    setError(null);
    setPendingOrder(null);
    setHasSentWaProof(false);
    setPaidSuccess(false);
    setCopied(false);
    closeCheckout();
  };

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(PAYMENT_INFO.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleStartPayment = async () => {
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: checkoutTarget.type,
          themeId: checkoutTarget.themeId,
          paymentMethod: selectedMethod,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memulai transaksi.");
        setSubmitting(false);
        return;
      }

      if (data.mode === "midtrans" && window.snap && data.token) {
        window.snap.pay(data.token, {
          onSuccess: async () => {
            await refreshUser();
            setPendingOrder({ order_id: data.order_id, token: data.token });
            setSubmitting(false);
          },
          onPending: async () => {
            await refreshUser();
            setPendingOrder({ order_id: data.order_id, token: data.token });
            setSubmitting(false);
          },
          onError: () => {
            setError("Pembayaran gagal diproses.");
            setSubmitting(false);
          },
          onClose: () => {
            setSubmitting(false);
          },
        });
        return;
      }

      setPendingOrder({ order_id: data.order_id, token: data.token });
      setHasSentWaProof(false);
      setSubmitting(false);
    } catch {
      setError("Koneksi ke server pembayaran terputus. Coba lagi.");
      setSubmitting(false);
    }
  };

  const handleConfirmAndOpenDashboard = async () => {
    if (!pendingOrder || !hasSentWaProof) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/payments/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: pendingOrder.order_id,
          payment_method: selectedMethod,
        }),
      });

      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Gagal mengonfirmasi pembayaran.");
        setSubmitting(false);
        return;
      }

      await refreshUser();
      setPaidSuccess(true);
      setSubmitting(false);
    } catch {
      setError("Gagal mengonfirmasi pembayaran.");
      setSubmitting(false);
    }
  };

  const methodLabel = selectedMethod === "dana" ? "DANA" : "GoPay";
  const buyerLabel = profile
    ? `${profile.full_name} (${profile.email})`
    : "Member AQUAPIXEL";
  const waText = encodeURIComponent(
    `Halo Admin AQUAPIXEL, saya ingin kirim bukti pembayaran:\n` +
      `• Nama/Email: ${buyerLabel}\n` +
      `• Order ID: ${pendingOrder?.order_id || "-"}\n` +
      `• Paket/Tema: ${checkoutTarget.title}\n` +
      `• Metode: ${methodLabel} (ke ${PAYMENT_INFO.number} a.n. ${PAYMENT_INFO.accountName})\n` +
      `• Nominal: ${formatRupiah(checkoutTarget.amount)}\n\n` +
      `Berikut saya lampirkan screenshot bukti transfernya. Terima kasih!`
  );
  const waUrl = `https://wa.me/${PAYMENT_INFO.whatsappNumber}?text=${waText}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="surface-card relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl p-6 text-slate-100">
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          aria-label="Tutup modal checkout"
        >
          <X className="h-5 w-5" />
        </button>

        {paidSuccess ? (
          <div className="py-4 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#3EF2B2]/15 text-[#3EF2B2]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-white">
              Bukti Pembayaran Terkirim!
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              {checkoutTarget.type === "subscription"
                ? "Akses Full PRO kamu kini aktif! Semua 12+ tema wallpaper akuarium sudah terbuka dan siap diunduh di Dashboard."
                : `Tema "${checkoutTarget.title}" berhasil dibuka dan siap diunduh di Dashboard!`}
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                onClick={() => {
                  handleClose();
                  router.push("/dashboard");
                }}
                className="btn-mint-glow flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
              >
                <LayoutDashboard className="h-4 w-4" />
                Masuk ke Dashboard
              </button>
              <button
                onClick={handleClose}
                className="rounded-xl border border-[#1E3A52] px-4 py-2.5 text-sm font-medium text-slate-300 hover:border-[#38BDF8] hover:text-white"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : !authenticated ? (
          <div className="py-3 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#38BDF8]/15 text-[#38BDF8]">
              <Lock className="h-6 w-6" />
            </div>
            <h3
              id="checkout-modal-title"
              className="text-xl font-bold text-white"
            >
              Masuk untuk Melanjutkan
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              Kamu perlu masuk ke akun AQUAPIXEL agar lisensi tema dan file{" "}
              <code className="text-[#3EF2B2]">.html</code> tersimpan aman di
              Dashboard milikmu.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                href="/auth"
                onClick={handleClose}
                className="btn-mint-glow block w-full rounded-xl px-4 py-2.5 text-center text-sm font-bold"
              >
                Masuk / Daftar Sekarang
              </Link>
              <button
                onClick={handleClose}
                className="w-full rounded-xl border border-[#1E3A52] px-4 py-2 text-sm text-slate-400 hover:text-white"
              >
                Nanti Saja
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
              <Sparkles className="h-4 w-4" />
              Pembayaran DANA &amp; GoPay
            </div>
            <h3
              id="checkout-modal-title"
              className="mt-1 text-xl font-bold text-white"
            >
              {checkoutTarget.type === "subscription"
                ? "Paket Full Akses Semua Tema"
                : `Beli Tema: ${checkoutTarget.title}`}
            </h3>

            {/* Ringkasan Harga */}
            <div className="mt-4 rounded-xl border border-[#1E3A52] bg-[#07131D]/85 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Item</span>
                <span className="font-semibold text-white">
                  {checkoutTarget.title}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-slate-400">Akses</span>
                <span className="text-[#3EF2B2]">
                  {checkoutTarget.type === "subscription"
                    ? "Full Semua Tema (12+ Tema)"
                    : "File .HTML Mandiri Selamanya"}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#1E3A52] pt-3">
                <span className="text-sm font-medium text-slate-300">
                  Total Transfer
                </span>
                <span className="text-xl font-extrabold text-[#3EF2B2]">
                  {formatRupiah(checkoutTarget.amount)}
                </span>
              </div>
            </div>

            {/* Pilihan E-Wallet: DANA & GoPay */}
            {!pendingOrder && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-slate-300">
                  Pilih Metode Pembayaran:
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedMethod("dana")}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-extrabold transition ${
                      selectedMethod === "dana"
                        ? "border-[#118EEA] bg-[#118EEA]/20 text-[#38BDF8] shadow-[0_0_16px_rgba(17,142,234,0.25)]"
                        : "border-[#1E3A52] bg-[#07131D]/60 text-slate-300 hover:border-[#38BDF8]/60"
                    }`}
                  >
                    <Wallet className="h-4 w-4" />
                    DANA
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMethod("gopay")}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-extrabold transition ${
                      selectedMethod === "gopay"
                        ? "border-[#3EF2B2] bg-[#3EF2B2]/15 text-[#3EF2B2] shadow-[0_0_16px_rgba(62,242,178,0.25)]"
                        : "border-[#1E3A52] bg-[#07131D]/60 text-slate-300 hover:border-[#3EF2B2]/60"
                    }`}
                  >
                    <Smartphone className="h-4 w-4" />
                    GoPay
                  </button>
                </div>
              </div>
            )}

            {/* Detail Nomor Tujuan Transfer */}
            <div className="mt-4 rounded-xl border border-[#38BDF8]/40 bg-gradient-to-br from-[#0A1E2E] to-[#07131D] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
                Transfer {methodLabel} ke Nomor Berikut:
              </p>

              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-[#1E3A52] bg-[#050E16] px-3.5 py-2.5">
                <div>
                  <p className="font-mono text-lg font-extrabold tracking-wider text-white">
                    {PAYMENT_INFO.number}
                  </p>
                  <p className="text-xs text-slate-300">
                    a.n.{" "}
                    <strong className="text-[#3EF2B2]">
                      {PAYMENT_INFO.accountName}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyNumber}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#1E3A52] bg-[#0E2030] px-2.5 py-1.5 text-xs font-bold text-slate-200 transition hover:border-[#3EF2B2] hover:text-[#3EF2B2]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#3EF2B2]" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin
                    </>
                  )}
                </button>
              </div>

              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                Transfer tepat sebesar{" "}
                <strong className="text-white">
                  {formatRupiah(checkoutTarget.amount)}
                </strong>{" "}
                ke {methodLabel} atas nama{" "}
                <strong className="text-slate-200">
                  {PAYMENT_INFO.accountName}
                </strong>
                .
              </p>
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </div>
            )}

            {/* Alur Wajib: Buat Pesanan -> Kirim Bukti WA ke 085861166900 -> Baru Muncul Tombol Masuk Dashboard */}
            {pendingOrder ? (
              <div className="mt-4 space-y-3 rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-emerald-300">
                    Langkah Wajib: Kirim Bukti Pembayaran
                  </p>
                  <span className="rounded bg-[#07131D] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                    {pendingOrder.order_id}
                  </span>
                </div>

                {!hasSentWaProof ? (
                  <>
                    <p className="text-xs leading-relaxed text-slate-200">
                      Kirim screenshot bukti transfer {methodLabel} ke WhatsApp
                      Admin{" "}
                      <strong className="font-mono text-white">
                        {PAYMENT_INFO.whatsappDisplay}
                      </strong>{" "}
                      terlebih dahulu. Tombol masuk ke{" "}
                      <strong>Dashboard</strong> akan terbuka otomatis setelah
                      kamu mengirim bukti ke WA.
                    </p>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setHasSentWaProof(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-extrabold text-[#05161A] shadow-[0_0_20px_rgba(16,185,129,0.4)] transition hover:bg-emerald-400"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Kirim Bukti Pembayaran ke WA ({PAYMENT_INFO.whatsappDisplay})
                    </a>

                    <div className="flex items-center justify-center gap-1.5 rounded-lg border border-[#1E3A52] bg-[#07131D]/70 px-3 py-2 text-[11px] text-slate-400">
                      <Lock className="h-3.5 w-3.5 text-amber-300" />
                      Tombol Dashboard terkunci sampai bukti dikirim ke WA
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 rounded-lg border border-[#3EF2B2]/40 bg-[#07131D]/75 px-3 py-2 text-xs text-[#3EF2B2]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        WhatsApp <strong>{PAYMENT_INFO.whatsappDisplay}</strong>{" "}
                        sudah dibuka. Pastikan kamu sudah mengirim screenshot
                        bukti transfer!
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleConfirmAndOpenDashboard}
                      className="btn-mint-glow flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Membuka Akses Dashboard...
                        </>
                      ) : (
                        <>
                          <LayoutDashboard className="h-4 w-4" />
                          Sudah Kirim Bukti — Masuk ke Dashboard
                        </>
                      )}
                    </button>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-center text-[11px] font-semibold text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
                    >
                      Buka ulang WhatsApp ({PAYMENT_INFO.whatsappDisplay})
                    </a>
                  </>
                )}
              </div>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleStartPayment}
                className="btn-mint-glow mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Membuat Pesanan {methodLabel}...
                  </>
                ) : (
                  <>
                    Bayar via {methodLabel} —{" "}
                    {formatRupiah(checkoutTarget.amount)}
                  </>
                )}
              </button>
            )}

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-[#3EF2B2]" />
              Transfer DANA/GoPay {PAYMENT_INFO.number} · Konfirmasi WA{" "}
              {PAYMENT_INFO.whatsappDisplay}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
