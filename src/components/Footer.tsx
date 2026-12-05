import React from "react";
import Link from "next/link";
import PixelGoldfishIcon from "./PixelGoldfishIcon";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#1E3A52]/80 bg-[#050E16]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <PixelGoldfishIcon className="h-7 w-7" />
              <span className="text-base font-extrabold tracking-wider text-white">
                AQUA<span className="text-[#3EF2B2]">PIXEL</span>
              </span>
            </Link>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-400">
              Platform wallpaper interaktif akuarium pixel-art retro berbasis
              file <code className="text-[#38BDF8]">.html</code> mandiri. Ringan,
              bebas lag, dan siap pakai di Windows Lively Wallpaper maupun macOS
              Plash.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-400">
            <Link href="/" className="hover:text-[#3EF2B2]">
              Home
            </Link>
            <Link href="/katalog" className="hover:text-[#3EF2B2]">
              Katalog Tema
            </Link>
            <Link href="/cara-pakai" className="hover:text-[#3EF2B2]">
              Cara Pakai
            </Link>
            <Link href="/#harga" className="hover:text-[#3EF2B2]">
              Harga / Paket
            </Link>
            <Link href="/dashboard" className="hover:text-[#3EF2B2]">
              Dashboard
            </Link>
            <Link href="/admin" className="text-slate-500 hover:text-[#3EF2B2]">
              Admin
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#1E3A52]/60 pt-6 text-[11px] text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} AQUAPIXEL Indonesia. Dibuat untuk ambient desk setup terbaikmu.</p>
          <p>Pembayaran via DANA &amp; GoPay · 085795699233 a.n. Rizqi Maulana Abdul Aziz</p>
        </div>
      </div>
    </footer>
  );
}
