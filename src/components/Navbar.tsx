"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crown, LayoutDashboard, Menu, Play, User, X } from "lucide-react";
import PixelGoldfishIcon from "./PixelGoldfishIcon";
import { useAuth } from "./AuthProvider";
import { PRO_PRICE } from "@/lib/themes";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/katalog", label: "Katalog Tema" },
  { href: "/cara-pakai", label: "Cara Pakai" },
  { href: "/#harga", label: "Harga / Paket" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { authenticated, profile, isProActive, openCheckout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (profile?.full_name || "AP")
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E3A52]/80 bg-[#07131D]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Left: Brand Logo */}
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1E3A52] bg-[#0E2030] shadow-inner transition group-hover:border-[#3EF2B2]/60">
            <PixelGoldfishIcon className="h-7 w-7" />
          </div>
          <span className="text-lg font-extrabold tracking-wider text-white">
            AQUA<span className="text-[#3EF2B2]">PIXEL</span>
          </span>
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Navigasi Utama">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                ? false
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1 text-sm font-medium transition ${
                  isActive
                    ? "text-[#38BDF8]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-gradient-to-r from-[#38BDF8] to-[#3EF2B2]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {authenticated && profile ? (
            <>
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
                  className="btn-mint-glow inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                >
                  <Crown className="h-3.5 w-3.5" />
                  Paket Full (Rp 30rb)
                </button>
              )}
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2.5 rounded-full border border-[#1E3A52] bg-[#0E2030] py-1.5 pl-2 pr-4 text-xs font-semibold text-slate-100 transition hover:border-[#38BDF8]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#38BDF8] to-[#6366F1] text-[11px] font-bold text-white">
                  {initials}
                </span>
                <span className="flex items-center gap-1.5">
                  <LayoutDashboard className="h-3.5 w-3.5 text-[#3EF2B2]" />
                  Dashboard
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="rounded-full border border-[#1E3A52] bg-[#0E2030]/90 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#38BDF8] hover:text-white"
              >
                Masuk / Daftar
              </Link>
              <Link
                href="/#live-demo"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/70 bg-[#38BDF8]/10 px-4 py-2 text-xs font-semibold text-[#38BDF8] transition hover:border-[#3EF2B2] hover:bg-[#3EF2B2]/15 hover:text-[#3EF2B2]"
              >
                <Play className="h-3 w-3 fill-current" />
                Coba Live Demo
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-lg border border-[#1E3A52] bg-[#0E2030] p-2 text-slate-200 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-[#1E3A52] bg-[#07131D] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-[#0E2030] hover:text-[#3EF2B2]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-[#1E3A52] pt-3">
              {authenticated ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="btn-mint-glow flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
                >
                  <User className="h-4 w-4" />
                  Buka Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-[#1E3A52] bg-[#0E2030] px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Masuk / Daftar
                  </Link>
                  <Link
                    href="/#live-demo"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-[#38BDF8]/70 px-4 py-2.5 text-center text-sm font-semibold text-[#38BDF8]"
                  >
                    Coba Live Demo
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
