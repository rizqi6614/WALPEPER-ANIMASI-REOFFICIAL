import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  Globe,
  Keyboard,
  Laptop,
  Monitor,
  MousePointerClick,
  Sparkles,
} from "lucide-react";

export default function CaraPakaiPage() {
  return (
    <div className="bg-dither-subtle min-h-screen">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1E3A52] bg-[#0E2030] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
            <Sparkles className="h-3.5 w-3.5 text-[#3EF2B2]" />
            Panduan Instalasi Cepat
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Cara Pakai Akuarium Digital AQUAPIXEL
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Tidak perlu install software berat atau plugin ribet. Setiap tema
            dikemas sebagai satu file <code className="text-[#3EF2B2]">.html</code>{" "}
            mandiri yang langsung berjalan di Windows maupun macOS.
          </p>
        </div>

        {/* 3-Step Visual Tutorial */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Step 1 */}
          <div className="surface-card relative flex flex-col rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#3EF2B2]/15 text-[#3EF2B2]">
                <Download className="h-6 w-6" />
              </div>
              <span className="font-mono text-2xl font-extrabold text-[#1E3A52]">
                01
              </span>
            </div>
            <h2 className="mt-5 text-lg font-bold text-white">
              Unduh File .HTML
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Setelah pembayaran berhasil (atau memilih tema gratis), buka{" "}
              <Link
                href="/dashboard"
                className="font-semibold text-[#38BDF8] underline underline-offset-2"
              >
                Dashboard Member
              </Link>{" "}
              lalu klik <strong>Unduh HTML</strong> untuk menyimpan file{" "}
              <code className="text-xs text-[#3EF2B2]">
                [tema]-aquapixel.html
              </code>{" "}
              ke komputer kamu.
            </p>
          </div>

          {/* Step 2 */}
          <div className="surface-card relative flex flex-col rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#38BDF8]/15 text-[#38BDF8]">
                <Globe className="h-6 w-6" />
              </div>
              <span className="font-mono text-2xl font-extrabold text-[#1E3A52]">
                02
              </span>
            </div>
            <h2 className="mt-5 text-lg font-bold text-white">
              Cara Browser (Instan)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Cukup <strong>klik 2x</strong> file{" "}
              <code className="text-xs text-[#3EF2B2]">.html</code> untuk
              membukanya di Chrome, Edge, atau Safari, lalu tekan tombol{" "}
              <kbd className="rounded border border-[#1E3A52] bg-[#07131D] px-1.5 py-0.5 font-mono text-xs font-bold text-[#3EF2B2]">
                Fn
              </kbd>{" "}
              +{" "}
              <kbd className="rounded border border-[#1E3A52] bg-[#07131D] px-1.5 py-0.5 font-mono text-xs font-bold text-[#3EF2B2]">
                F11
              </kbd>{" "}
              (atau <kbd className="rounded border border-[#1E3A52] bg-[#07131D] px-1.5 py-0.5 font-mono text-xs font-bold text-[#38BDF8]">F</kbd>) untuk
              mode layar penuh (fullscreen) ambient!
            </p>
          </div>

          {/* Step 3 */}
          <div className="surface-card relative flex flex-col rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                <Monitor className="h-6 w-6" />
              </div>
              <span className="font-mono text-2xl font-extrabold text-[#1E3A52]">
                03
              </span>
            </div>
            <h2 className="mt-5 text-lg font-bold text-white">
              Live Wallpaper Desktop
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Ingin akuarium berjalan permanen di belakang ikon desktop? Impor
              file <code className="text-xs text-[#3EF2B2]">.html</code> ke{" "}
              <strong className="text-white">Lively Wallpaper</strong> (Windows
              - Gratis) atau <strong className="text-white">Plash</strong>{" "}
              (macOS - Gratis).
            </p>
          </div>
        </div>

        {/* OS-Specific Detailed Boxes */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="surface-card rounded-2xl p-6">
            <div className="flex items-center gap-2.5 text-[#38BDF8]">
              <Monitor className="h-5 w-5" />
              <h3 className="text-base font-bold text-white">
                Pengguna Windows — Lively Wallpaper (Gratis)
              </h3>
            </div>
            <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm text-slate-300">
              <li>
                Unduh <strong>Lively Wallpaper</strong> gratis dari Microsoft
                Store atau situs resminya.
              </li>
              <li>
                Buka Lively Wallpaper, klik ikon <strong>+ (Add Wallpaper)</strong>.
              </li>
              <li>
                Seret (drag &amp; drop) file{" "}
                <code className="text-[#3EF2B2]">.html</code> AQUAPIXEL ke dalam
                jendela Lively lalu klik <strong>OK</strong>.
              </li>
              <li>
                Selesai! Akuarium berjalan mulus 60 FPS di belakang ikon desktop
                dan tetap bisa diklik untuk memberi makan ikan.
              </li>
            </ol>
          </div>

          <div className="surface-card rounded-2xl p-6">
            <div className="flex items-center gap-2.5 text-[#3EF2B2]">
              <Laptop className="h-5 w-5" />
              <h3 className="text-base font-bold text-white">
                Pengguna macOS — Plash (Gratis)
              </h3>
            </div>
            <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm text-slate-300">
              <li>
                Install aplikasi gratis <strong>Plash</strong> dari Mac App
                Store.
              </li>
              <li>
                Klik ikon Plash di menu bar atas, pilih{" "}
                <strong>Add Website / Local File</strong>.
              </li>
              <li>
                Pilih file <code className="text-[#3EF2B2]">.html</code>{" "}
                AQUAPIXEL yang sudah diunduh dari Finder.
              </li>
              <li>
                Aktifkan <em>Browsing Mode</em> di Plash kapan saja jika ingin
                memberi makan ikan atau menekan tombol{" "}
                <code className="text-[#38BDF8]">H</code> untuk ganti palet.
              </li>
            </ol>
          </div>
        </div>

        {/* Built-in Interactive Controls Card */}
        <div className="surface-card mt-8 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-[#3EF2B2]">
            <Keyboard className="h-5 w-5" />
            <h3 className="text-base font-bold text-white">
              Kontrol Interaktif &amp; Shortcut Tersembunyi di Dalam File .HTML
            </h3>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#1E3A52] bg-[#07131D]/80 p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#3EF2B2]">
                <MousePointerClick className="h-4 w-4" />
                Klik / Tap Layar
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Menjatuhkan pelet makanan ikan dengan efek riak air interaktif.
              </p>
            </div>
            <div className="rounded-xl border border-[#1E3A52] bg-[#07131D]/80 p-3.5">
              <div className="font-mono text-xs font-bold text-[#38BDF8]">
                Tombol [H]
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Menampilkan / menyembunyikan panel kontrol minimalis di sudut
                layar.
              </p>
            </div>
            <div className="rounded-xl border border-[#1E3A52] bg-[#07131D]/80 p-3.5">
              <div className="font-mono text-xs font-bold text-[#38BDF8]">
                Tombol [Fn + F11] / [F]
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Masuk atau keluar dari mode layar penuh (fullscreen) secara instan.
              </p>
            </div>
            <div className="rounded-xl border border-[#1E3A52] bg-[#07131D]/80 p-3.5">
              <div className="font-mono text-xs font-bold text-[#38BDF8]">
                Tombol [1 – 7]
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Berpindah antar palet warna akuarium secara langsung tanpa ribet.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="/api/download/sunken-ship"
            className="btn-mint-glow inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold"
          >
            <Download className="h-4 w-4" />
            Coba Unduh Tema Gratis (Sunken Ship)
          </a>
          <Link
            href="/katalog"
            className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/60 px-6 py-3 text-sm font-bold text-[#38BDF8] transition hover:border-[#3EF2B2] hover:text-[#3EF2B2]"
          >
            Jelajahi Semua Tema
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
