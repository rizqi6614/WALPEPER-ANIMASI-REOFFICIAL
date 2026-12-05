import React from "react";
import Link from "next/link";
import { CheckCircle2, Cpu, FileCode2, Monitor, Sparkles } from "lucide-react";
import HeroMonitorDemo from "@/components/HeroMonitorDemo";
import LandingHeroActions from "@/components/LandingHeroActions";
import LandingPricing from "@/components/LandingPricing";
import PixelGoldfishIcon from "@/components/PixelGoldfishIcon";

export default function HomePage() {
  return (
    <div className="bg-dither-subtle">
      {/* Hero Section (2-Column Layout) */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 md:pt-16 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#0E2030]/90 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.18em] text-[#38BDF8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3EF2B2]" />
              PIXELQUARIUM
            </span>

            <h1 className="mt-4 text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl">
              Miliki Akuarium Digital untuk Layarmu{" "}
              <span className="inline-flex items-center align-middle">
                <PixelGoldfishIcon className="inline-block h-10 w-10 sm:h-11 sm:w-11" />
                <Sparkles className="ml-1 inline-block h-7 w-7 text-amber-300" />
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Ubah monitor menjadi akuarium retro pixel-art yang estetik.
              Ringan, berbasis HTML5, dan interaktif. Sempurna untuk ambient
              desk setup!
            </p>

            {/* Dual CTAs */}
            <LandingHeroActions />

            {/* Feature Checkmarks */}
            <ul className="mt-7 grid grid-cols-1 gap-2.5 text-sm text-slate-200 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>File .HTML Mandiri</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>Ringan (Tanpa Lag)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>Dukung Lively Wallpaper &amp; Mac</span>
              </li>
            </ul>
          </div>

          {/* Right Column: Live Interactive Monitor Demo */}
          <div className="lg:col-span-6">
            <HeroMonitorDemo />
          </div>
        </div>
      </section>

      {/* Compact Value Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="surface-card rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3EF2B2]/12 text-[#3EF2B2]">
              <FileCode2 className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-bold text-white">
              100% File .HTML Mandiri
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Seluruh kode grafis, shader dither 4×4 Bayer, dan animasi ikan
              dikemas dalam satu file HTML ringan ~24 KB tanpa ketergantungan
              internet.
            </p>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#38BDF8]/12 text-[#38BDF8]">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-bold text-white">
              Super Ringan 60 FPS
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Dirender di resolusi virtual pixel-art tajam dan diskalakan mulus
              ke 1080p, 2K, maupun 4K dengan konsumsi CPU/GPU minimal.
            </p>
          </div>

          <div className="surface-card rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300">
              <Monitor className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-base font-bold text-white">
              Siap untuk Windows &amp; macOS
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Cukup klik 2x untuk layar penuh browser atau impor ke{" "}
              <Link
                href="/cara-pakai"
                className="font-semibold text-[#3EF2B2] underline underline-offset-2"
              >
                Lively Wallpaper / Plash
              </Link>{" "}
              agar aktif permanen di belakang ikon desktop.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section (#harga) */}
      <LandingPricing />
    </div>
  );
}
