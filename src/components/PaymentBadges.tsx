import React from "react";
import { Smartphone, Wallet } from "lucide-react";
import { PAYMENT_INFO } from "@/lib/themes";

export default function PaymentBadges() {
  return (
    <div className="mt-10 text-center">
      <p className="text-xs font-medium tracking-wide text-slate-400">
        Metode pembayaran resmi &amp; instan
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        {/* DANA */}
        <div className="inline-flex items-center gap-2.5 rounded-xl border border-sky-400/40 bg-[#0E2030]/95 px-5 py-2.5 text-sm font-extrabold tracking-wide text-white shadow-[0_0_18px_rgba(17,142,234,0.16)]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#118EEA] text-white">
            <Wallet className="h-3.5 w-3.5" />
          </span>
          <span className="text-[#38BDF8]">DANA</span>
        </div>

        {/* GoPay */}
        <div className="inline-flex items-center gap-2.5 rounded-xl border border-[#3EF2B2]/40 bg-[#0E2030]/95 px-5 py-2.5 text-sm font-extrabold tracking-wide text-white shadow-[0_0_18px_rgba(0,174,214,0.16)]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00AED6] text-white">
            <Smartphone className="h-3.5 w-3.5" />
          </span>
          <span className="text-[#3EF2B2]">GoPay</span>
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Tujuan Transfer:{" "}
        <span className="font-mono font-bold text-slate-200">
          {PAYMENT_INFO.number}
        </span>{" "}
        a.n.{" "}
        <span className="font-semibold text-white">
          {PAYMENT_INFO.accountName}
        </span>
      </p>
    </div>
  );
}
