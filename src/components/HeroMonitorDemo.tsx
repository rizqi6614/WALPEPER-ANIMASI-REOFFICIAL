"use client";

import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import AquariumCanvas from "./AquariumCanvas";
import type { ScenePreset } from "@/lib/themes";

const DEMO_THEMES: Array<{ key: ScenePreset; label: string }> = [
  { key: "classic-goldfish", label: "Classic" },
  { key: "golden-reef", label: "Reef" },
  { key: "aurora-arctic", label: "Aurora" },
  { key: "atlantis-ruins", label: "Atlantis" },
  { key: "starlight-coral-castle", label: "Castle" },
  { key: "neo-tokyo-aquarium", label: "Cyber" },
];

export default function HeroMonitorDemo() {
  const [preset, setPreset] = useState<ScenePreset>("classic-goldfish");
  const [hasInteracted, setHasInteracted] = useState(false);
  const [feedCount, setFeedCount] = useState(0);

  return (
    <div id="live-demo" className="relative mx-auto w-full max-w-[560px]">
      <div
        className="pointer-events-none absolute -inset-4 rounded-[28px] bg-gradient-to-tr from-[#38BDF8]/20 via-[#3EF2B2]/15 to-indigo-500/15 blur-2xl"
        aria-hidden="true"
      />

      {/* Stylized Desktop Monitor Frame */}
      <div className="relative rounded-2xl border-2 border-[#38BDF8]/75 bg-[#091824] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.65),0_0_28px_rgba(56,189,248,0.18)]">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#1E3A52] bg-[#07131D]">
          <AquariumCanvas
            preset={preset}
            width={400}
            height={250}
            interactive
            dither
            fishCount={9}
            onInteract={() => {
              setHasInteracted(true);
              setFeedCount((c) => c + 1);
            }}
          />

          {/* Top-left LIVE PREVIEW badge */}
          <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-amber-400/40 bg-[#1B1712]/80 px-3 py-1 backdrop-blur-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#3EF2B2]" />
            <span className="text-[11px] font-bold tracking-wider text-amber-200">
              LIVE PREVIEW
            </span>
          </div>

          {/* Interactive overlay tooltip */}
          {!hasInteracted ? (
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 max-w-[235px] rounded-xl border border-white/15 bg-[#07131D]/85 px-3.5 py-2.5 text-center shadow-xl backdrop-blur-md">
              <p className="text-xs font-bold text-white">
                Klik untuk Berinteraksi
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300">
                (Beri makan ikan ♥★, ganti tema)
              </p>
            </div>
          ) : (
            <div className="pointer-events-none absolute right-3 top-3 rounded-full border border-[#3EF2B2]/40 bg-[#07131D]/80 px-2.5 py-1 text-[10px] font-semibold text-[#3EF2B2] backdrop-blur-sm">
              <Sparkles className="mr-1 inline h-3 w-3" />
              Pelet dijatuhkan ({feedCount}x)
            </div>
          )}

          {/* Quick Theme Switcher Bar */}
          <div className="absolute inset-x-2.5 bottom-2.5 flex flex-wrap items-center justify-center gap-1 rounded-lg border border-white/10 bg-[#07131D]/78 p-1.5 backdrop-blur-md">
            {DEMO_THEMES.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPreset(item.key);
                  setHasInteracted(true);
                }}
                className={`rounded-md px-2 py-1 text-[10px] font-semibold transition ${
                  preset === item.key
                    ? "bg-[#3EF2B2] text-[#05161A]"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-center">
          <span className="h-1 w-8 rounded-full bg-[#38BDF8]/40" />
        </div>
      </div>

      {/* Monitor Stand */}
      <div className="mx-auto flex flex-col items-center" aria-hidden="true">
        <div className="h-7 w-20 bg-gradient-to-b from-[#1E3A52] to-[#0E2030] [clip-path:polygon(15%_0%,85%_0%,100%_100%,0%_100%)]" />
        <div className="h-2 w-44 rounded-full border border-[#38BDF8]/50 bg-gradient-to-r from-[#0E2030] via-[#1E3A52] to-[#0E2030] shadow-[0_6px_20px_rgba(56,189,248,0.22)]" />
      </div>
    </div>
  );
}
