"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Crown } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { PRO_PRICE } from "@/lib/themes";

export default function LandingHeroActions() {
  const { openCheckout } = useAuth();

  return (
    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <button
        type="button"
        onClick={() =>
          openCheckout({
            type: "subscription",
            title: "Paket Full Akses Semua Tema (PRO)",
            amount: PRO_PRICE,
          })
        }
        className="btn-mint-glow inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold tracking-tight"
      >
        <Crown className="h-4 w-4" />
        Akses Full Semua Tema - Rp 30.000
      </button>

      <Link
        href="/katalog"
        className="inline-flex items-center justify-center gap-2 rounded-full border border-[#3EF2B2]/60 bg-[#0E2030]/80 px-6 py-3.5 text-sm font-bold text-slate-100 transition hover:border-[#3EF2B2] hover:bg-[#3EF2B2]/10 hover:text-[#3EF2B2]"
      >
        Beli Tema (HTML) - Mulai Rp10rb
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
