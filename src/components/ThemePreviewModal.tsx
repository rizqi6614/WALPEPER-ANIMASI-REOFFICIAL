"use client";

import React, { useEffect, useState } from "react";
import {
  Crown,
  Download,
  Minus,
  Plus,
  ShoppingCart,
  Sparkles,
  X,
} from "lucide-react";
import AquariumCanvas from "./AquariumCanvas";
import { formatRupiah, type ThemeItem } from "@/lib/themes";

interface ThemePreviewModalProps {
  theme: ThemeItem | null;
  canDownload: boolean;
  onClose: () => void;
  onBuy: (theme: ThemeItem) => void;
  onDownload: (theme: ThemeItem) => void;
}

export default function ThemePreviewModal({
  theme,
  canDownload,
  onClose,
  onBuy,
  onDownload,
}: ThemePreviewModalProps) {
  const [fishCount, setFishCount] = useState(9);
  const [dither, setDither] = useState(true);
  const [feeds, setFeeds] = useState(0);

  useEffect(() => {
    if (!theme) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [theme, onClose]);

  if (!theme) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040B12]/90 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau ${theme.title}`}
    >
      <div className="relative flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#38BDF8]/40 bg-[#07131D] shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
        {/* Top Modal Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3A52] bg-[#0E2030]/95 px-4 py-3">
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">
                  {theme.title}
                </h3>
                {theme.badge_type === "PRO" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#6366F1] px-2 py-0.5 text-[10px] font-bold text-white">
                    <Crown className="h-2.5 w-2.5" />
                    PRO
                  </span>
                )}
                {theme.is_free && (
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    GRATIS
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Klik di mana saja pada layar untuk memberi makan ikan{" "}
                {feeds > 0 ? `· ${feeds}x diberi makan` : ""}
              </p>
            </div>
          </div>

          {/* Interactive Live Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-lg border border-[#1E3A52] bg-[#07131D] px-2.5 py-1 text-xs text-slate-300">
              <span>Ikan:</span>
              <button
                type="button"
                onClick={() => setFishCount((c) => Math.max(2, c - 1))}
                className="rounded p-0.5 hover:bg-slate-800 hover:text-white"
                aria-label="Kurangi ikan"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-4 text-center font-bold text-[#3EF2B2]">
                {fishCount}
              </span>
              <button
                type="button"
                onClick={() => setFishCount((c) => Math.min(20, c + 1))}
                className="rounded p-0.5 hover:bg-slate-800 hover:text-white"
                aria-label="Tambah ikan"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDither((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                dither
                  ? "border-[#3EF2B2]/60 bg-[#3EF2B2]/15 text-[#3EF2B2]"
                  : "border-[#1E3A52] bg-[#07131D] text-slate-400"
              }`}
            >
              4×4 Dither: {dither ? "ON" : "OFF"}
            </button>

            {canDownload ? (
              <button
                type="button"
                onClick={() => onDownload(theme)}
                className="btn-mint-glow inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh HTML
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBuy(theme);
                }}
                className="btn-mint-glow inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Beli ({formatRupiah(theme.price)})
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#1E3A52] bg-[#07131D] p-1.5 text-slate-300 transition hover:border-rose-400/60 hover:text-white"
              aria-label="Tutup pratinjau"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Fullscreen Interactive Live Canvas Area */}
        <div className="relative flex-1 overflow-hidden bg-black">
          <AquariumCanvas
            preset={theme.slug}
            width={480}
            height={270}
            interactive
            dither={dither}
            fishCount={fishCount}
            onInteract={() => setFeeds((n) => n + 1)}
          />

          {/* Subtle AQUAPIXEL PREVIEW Watermark */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="select-none rounded-xl border border-white/10 bg-[#07131D]/25 px-6 py-2.5 text-center backdrop-blur-[1px]">
              <span className="font-mono text-lg font-extrabold tracking-[0.35em] text-white/35 sm:text-2xl">
                AQUAPIXEL PREVIEW
              </span>
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#07131D]/75 px-3 py-1 text-[11px] text-slate-200 backdrop-blur-sm">
            <Sparkles className="h-3 w-3 text-[#3EF2B2]" />
            File unduhan asli bebas watermark &amp; berjalan 60 FPS offline
          </div>
        </div>
      </div>
    </div>
  );
}
