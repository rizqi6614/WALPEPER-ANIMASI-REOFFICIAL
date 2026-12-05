"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Crown, Download, Sparkles } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { PRO_PRICE } from "@/lib/themes";
import PaymentBadges from "./PaymentBadges";

export default function LandingPricing() {
  const { openCheckout } = useAuth();

  return (
    <section
      id="harga"
      className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="mb-10 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1E3A52] bg-[#0E2030] px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#38BDF8]">
          <Sparkles className="h-3.5 w-3.5 text-[#3EF2B2]" />
          Pilih Paket Favoritmu
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
          Harga Hemat, Bayar Mudah via DANA &amp; GoPay
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
          Beli satuan hanya Rp 10.000/wallpaper atau ambil Paket Full Rp 30.000
          untuk membuka semua 12+ koleksi tema akuarium interaktif!
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Card 1: BELI SATUAN — Rp 10.000 */}
        <div className="surface-card flex flex-col justify-between rounded-2xl p-7 transition">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#38BDF8]">
              BELI SATUAN
            </p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white sm:text-4xl">
                Rp 10.000
              </span>
              <span className="text-sm font-medium text-slate-400">
                per wallpaper
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Cocok untuk kamu yang ingin memiliki satu atau dua tema favorit
              selamanya dengan harga super terjangkau.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-slate-200">
              <li className="flex items-center gap-2.5">
                <Download className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>Unduh file .HTML mandiri selamanya</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>Akses Offline 100% (tanpa internet)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>Kompatibel Lively Wallpaper &amp; Plash macOS</span>
              </li>
            </ul>
          </div>

          <Link
            href="/katalog"
            className="mt-8 block w-full rounded-xl border border-[#38BDF8]/70 bg-[#38BDF8]/10 px-5 py-3 text-center text-sm font-bold text-[#38BDF8] transition hover:border-[#3EF2B2] hover:bg-[#3EF2B2]/15 hover:text-[#3EF2B2]"
          >
            Pilih Tema (Rp 10.000)
          </Link>
        </div>

        {/* Card 2: PAKET FULL / PRO — Rp 30.000 */}
        <div className="pro-card-border flex flex-col justify-between rounded-2xl p-7 shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
                PAKET FULL (PRO)
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#6366F1] px-2.5 py-0.5 text-[11px] font-bold text-white">
                <Crown className="h-3 w-3" />
                PALING HEMAT
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold text-white sm:text-4xl">
                Rp 30.000
              </span>
              <span className="text-sm font-medium text-slate-300">
                / full akses
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-300">
              Buka seluruh 12+ koleksi tema eksklusif PRO, animasi spesies
              lengkap, dan update tema baru!
            </p>

            <ul className="mt-6 space-y-3 text-sm text-slate-100">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" />
                <span>Akses FULL semua 12+ tema &amp; update baru</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" />
                <span>Kustomisasi bebas (13 palet, ikan, ikon pixel, dither)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" />
                <span>Unduh semua file .HTML tanpa batas</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() =>
              openCheckout({
                type: "subscription",
                title: "Paket Full Akses Semua Tema (PRO)",
                amount: PRO_PRICE,
              })
            }
            className="btn-mint-glow mt-8 w-full rounded-xl px-5 py-3 text-sm font-extrabold"
          >
            Ambil Paket Full (Rp 30.000)
          </button>
        </div>
      </div>

      <PaymentBadges />
    </section>
  );
}
