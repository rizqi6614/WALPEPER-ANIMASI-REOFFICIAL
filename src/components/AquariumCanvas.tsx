"use client";

import React, { useEffect, useRef } from "react";
import type { ScenePreset } from "@/lib/themes";

interface AquariumCanvasProps {
  preset: ScenePreset;
  width?: number;
  height?: number;
  interactive?: boolean;
  dither?: boolean;
  fishCount?: number;
  className?: string;
  onInteract?: () => void;
}

type SceneMode =
  | "goldfish"
  | "jellyfish"
  | "reef"
  | "cyber"
  | "koi"
  | "submarine"
  | "shipwreck"
  | "aurora"
  | "sakura-moon"
  | "atlantis"
  | "vaporwave"
  | "lagoon"
  | "castle";

interface PresetConfig {
  bgTop: [number, number, number];
  bgMid: [number, number, number];
  bgBot: [number, number, number];
  sandTop: [number, number, number];
  sandBot: [number, number, number];
  rockA: [number, number, number];
  rockB: [number, number, number];
  weedA: [number, number, number];
  weedB: [number, number, number];
  ditherSpread: number;
  colorLevels: number;
  mode: SceneMode;
}

const PRESETS: Record<ScenePreset, PresetConfig> = {
  "classic-goldfish": {
    bgTop: [195, 232, 245],
    bgMid: [54, 134, 186],
    bgBot: [10, 42, 74],
    sandTop: [102, 122, 146],
    sandBot: [36, 48, 70],
    rockA: [48, 66, 94],
    rockB: [78, 98, 130],
    weedA: [38, 148, 106],
    weedB: [76, 206, 146],
    ditherSpread: 32,
    colorLevels: 6,
    mode: "goldfish",
  },
  "midnight-ocean": {
    bgTop: [18, 38, 84],
    bgMid: [8, 18, 46],
    bgBot: [4, 8, 22],
    sandTop: [22, 32, 62],
    sandBot: [9, 13, 28],
    rockA: [18, 24, 52],
    rockB: [42, 52, 98],
    weedA: [40, 74, 152],
    weedB: [108, 144, 252],
    ditherSpread: 26,
    colorLevels: 6,
    mode: "jellyfish",
  },
  "golden-reef": {
    bgTop: [118, 230, 246],
    bgMid: [30, 158, 200],
    bgBot: [12, 82, 122],
    sandTop: [220, 194, 138],
    sandBot: [158, 128, 82],
    rockA: [118, 86, 110],
    rockB: [172, 122, 138],
    weedA: [36, 174, 120],
    weedB: [92, 232, 160],
    ditherSpread: 28,
    colorLevels: 7,
    mode: "reef",
  },
  "neo-tokyo-aquarium": {
    bgTop: [62, 26, 108],
    bgMid: [22, 24, 72],
    bgBot: [10, 14, 38],
    sandTop: [50, 38, 96],
    sandBot: [18, 18, 46],
    rockA: [40, 28, 76],
    rockB: [92, 56, 146],
    weedA: [28, 202, 186],
    weedB: [224, 92, 252],
    ditherSpread: 30,
    colorLevels: 6,
    mode: "cyber",
  },
  "cozy-koi-pond": {
    bgTop: [58, 126, 108],
    bgMid: [30, 84, 74],
    bgBot: [14, 46, 44],
    sandTop: [64, 88, 76],
    sandBot: [28, 42, 38],
    rockA: [88, 92, 86],
    rockB: [134, 136, 126],
    weedA: [58, 146, 86],
    weedB: [108, 196, 118],
    ditherSpread: 26,
    colorLevels: 7,
    mode: "koi",
  },
  "submarine-view": {
    bgTop: [70, 182, 186],
    bgMid: [22, 108, 128],
    bgBot: [8, 42, 58],
    sandTop: [36, 74, 82],
    sandBot: [16, 34, 42],
    rockA: [26, 56, 68],
    rockB: [54, 96, 108],
    weedA: [30, 140, 96],
    weedB: [78, 202, 136],
    ditherSpread: 28,
    colorLevels: 6,
    mode: "submarine",
  },
  "sunken-ship": {
    bgTop: [52, 138, 162],
    bgMid: [20, 74, 98],
    bgBot: [8, 30, 46],
    sandTop: [72, 96, 100],
    sandBot: [28, 44, 52],
    rockA: [34, 52, 60],
    rockB: [62, 84, 90],
    weedA: [42, 122, 88],
    weedB: [88, 174, 122],
    ditherSpread: 30,
    colorLevels: 6,
    mode: "shipwreck",
  },
  "aurora-arctic": {
    bgTop: [16, 46, 74],
    bgMid: [18, 92, 122],
    bgBot: [10, 34, 62],
    sandTop: [128, 188, 212],
    sandBot: [58, 102, 134],
    rockA: [64, 118, 148],
    rockB: [136, 204, 230],
    weedA: [42, 178, 166],
    weedB: [110, 240, 218],
    ditherSpread: 26,
    colorLevels: 7,
    mode: "aurora",
  },
  "sakura-moon-bay": {
    bgTop: [34, 24, 68],
    bgMid: [42, 46, 98],
    bgBot: [16, 24, 54],
    sandTop: [78, 64, 98],
    sandBot: [32, 28, 52],
    rockA: [48, 38, 72],
    rockB: [88, 66, 114],
    weedA: [72, 116, 136],
    weedB: [236, 148, 198],
    ditherSpread: 26,
    colorLevels: 7,
    mode: "sakura-moon",
  },
  "atlantis-ruins": {
    bgTop: [54, 168, 198],
    bgMid: [22, 92, 136],
    bgBot: [10, 38, 72],
    sandTop: [152, 164, 154],
    sandBot: [72, 88, 92],
    rockA: [84, 108, 120],
    rockB: [136, 168, 178],
    weedA: [36, 164, 138],
    weedB: [82, 232, 198],
    ditherSpread: 28,
    colorLevels: 7,
    mode: "atlantis",
  },
  "vaporwave-tank": {
    bgTop: [98, 28, 122],
    bgMid: [48, 26, 96],
    bgBot: [18, 14, 56],
    sandTop: [118, 42, 142],
    sandBot: [38, 16, 72],
    rockA: [76, 30, 108],
    rockB: [168, 64, 196],
    weedA: [34, 214, 224],
    weedB: [244, 114, 216],
    ditherSpread: 28,
    colorLevels: 7,
    mode: "vaporwave",
  },
  "emerald-turtle-lagoon": {
    bgTop: [118, 238, 208],
    bgMid: [28, 162, 142],
    bgBot: [10, 74, 78],
    sandTop: [212, 196, 144],
    sandBot: [138, 122, 82],
    rockA: [52, 104, 96],
    rockB: [88, 152, 136],
    weedA: [32, 168, 110],
    weedB: [96, 236, 156],
    ditherSpread: 26,
    colorLevels: 7,
    mode: "lagoon",
  },
  "starlight-coral-castle": {
    bgTop: [54, 48, 124],
    bgMid: [34, 72, 142],
    bgBot: [16, 32, 78],
    sandTop: [164, 142, 178],
    sandBot: [82, 64, 108],
    rockA: [96, 74, 134],
    rockB: [152, 118, 196],
    weedA: [64, 178, 164],
    weedB: [248, 174, 216],
    ditherSpread: 26,
    colorLevels: 7,
    mode: "castle",
  },
};

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const BAYER_OFFSET = new Float32Array(BAYER4.map((v) => v / 16 - 0.46875));

function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function rgb(arr: [number, number, number]) {
  return `rgb(${arr[0]},${arr[1]},${arr[2]})`;
}

export default function AquariumCanvas({
  preset,
  width = 320,
  height = 180,
  interactive = true,
  dither = true,
  fishCount = 9,
  className = "",
  onInteract,
}: AquariumCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const presetRef = useRef<ScenePreset>(preset);
  const ditherRef = useRef<boolean>(dither);
  const fishCountRef = useRef<number>(fishCount);
  const dropFoodRef = useRef<((x: number, y: number) => void) | null>(null);

  presetRef.current = preset;
  ditherRef.current = dither;
  fishCountRef.current = fishCount;

  useEffect(() => {
    const displayCanvas = canvasRef.current;
    if (!displayCanvas) return;

    const W = width;
    const H = height;
    const sx = W / 480;
    const sy = H / 270;

    const displayCtx = displayCanvas.getContext("2d", { alpha: false });
    if (!displayCtx) return;
    displayCtx.imageSmoothingEnabled = false;

    const sceneCanvas = document.createElement("canvas");
    sceneCanvas.width = W;
    sceneCanvas.height = H;
    const ctx = sceneCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    type FishSpecies = "goldfish" | "angelfish" | "betta" | "lantern";

    interface Fish {
      x: number;
      y: number;
      vx: number;
      vy: number;
      speed: number;
      size: number;
      phase: number;
      wanderAngle: number;
      bodyColor: string;
      accentColor: string;
      tailColor: string;
      facing: number;
      species: FishSpecies;
    }

    interface IconPop {
      x: number;
      y: number;
      vy: number;
      life: number;
      kind: "heart" | "star" | "sparkle";
      color: string;
    }

    const createFish = (index: number): Fish => {
      const facing = hash(index * 19 + 3) < 0.5 ? 1 : -1;
      const palettes: Array<[string, string, string]> = [
        ["#ff5c28", "#ff9b42", "#fff4ea"],
        ["#f59e0b", "#fde047", "#ffffff"],
        ["#ef4444", "#ffffff", "#fecaca"],
        ["#fb7185", "#fdba74", "#fff1f2"],
        ["#38bdf8", "#fef08a", "#e0f2fe"],
        ["#c084fc", "#f472b6", "#fae8ff"],
        ["#34d399", "#a7f3d0", "#ecfdf5"],
      ];
      const speciesList: FishSpecies[] = [
        "goldfish",
        "angelfish",
        "goldfish",
        "betta",
        "lantern",
      ];
      const colors = palettes[index % palettes.length];
      return {
        x: 42 + hash(index * 23 + 1) * 396,
        y: 34 + hash(index * 29 + 5) * 162,
        vx: facing * (15 + hash(index * 31) * 14),
        vy: (hash(index * 37) - 0.5) * 6,
        speed: 19 + hash(index * 41) * 13,
        size: 0.78 + hash(index * 43) * 0.44,
        phase: hash(index * 47) * Math.PI * 2,
        wanderAngle: hash(index * 53) * Math.PI * 2,
        bodyColor: colors[0],
        accentColor: colors[1],
        tailColor: colors[2],
        facing,
        species: speciesList[index % speciesList.length],
      };
    };

    const fishList: Fish[] = [];
    for (let i = 0; i < fishCountRef.current; i++) {
      fishList.push(createFish(i));
    }

    const weedPositions = [18, 36, 56, 82, 114, 152, 214, 332, 376, 412, 444, 464];
    const seaweeds = weedPositions.map((pos, w) => ({
      x: pos + (hash(w * 3) - 0.5) * 10,
      height: 44 + Math.floor(hash(w * 7 + 2) * 76),
      phase: hash(w * 11) * Math.PI * 2,
      blades: 2 + Math.floor(hash(w * 13) * 3),
      thickness: 2 + Math.floor(hash(w * 17) * 2),
    }));

    const rocks = [
      { x: 52, y: 246, rx: 38, ry: 18 },
      { x: 118, y: 250, rx: 46, ry: 20 },
      { x: 186, y: 252, rx: 30, ry: 14 },
      { x: 312, y: 250, rx: 40, ry: 18 },
      { x: 392, y: 248, rx: 52, ry: 22 },
      { x: 454, y: 252, rx: 32, ry: 15 },
    ];

    const corals = [
      { x: 64, y: 242, h: 38, color: "#fb923c", accent: "#fde047" },
      { x: 148, y: 246, h: 30, color: "#f472b6", accent: "#fbcfe8" },
      { x: 348, y: 244, h: 44, color: "#f97316", accent: "#fed7aa" },
      { x: 426, y: 245, h: 32, color: "#a855f7", accent: "#e9d5ff" },
    ];

    const bubbles = Array.from({ length: 28 }, (_, bu) => ({
      x:
        bu < 10
          ? 28 + hash(bu * 5) * 28
          : bu < 18
          ? 210 + hash(bu * 3) * 48
          : 382 + hash(bu * 7) * 72,
      y: hash(bu * 11) * 270,
      r: hash(bu * 13) < 0.72 ? 1 : 2,
      vy: 14 + hash(bu * 17) * 20,
      wobble: hash(bu * 19) * Math.PI * 2,
    }));

    const sparkles = Array.from({ length: 24 }, (_, sp) => ({
      x: hash(sp * 7 + 3) * 480,
      y: 16 + hash(sp * 11 + 5) * 210,
      phase: hash(sp * 13) * Math.PI * 2,
      vy: 4 + hash(sp * 17) * 6,
      kind: sp % 3 === 0 ? "star" : "sparkle",
    }));

    const jellies = Array.from({ length: 4 }, (_, j) => ({
      x: 75 + j * 105 + hash(j * 9) * 24,
      y: 55 + (j % 2) * 52,
      phase: j * 1.4,
      scale: 0.78 + (j % 2) * 0.34,
      hue: j % 2 === 0 ? "#c084fc" : "#38bdf8",
    }));

    const petals = Array.from({ length: 22 }, (_, p) => ({
      x: hash(p * 3 + 1) * 480,
      y: hash(p * 7 + 2) * 270,
      vx: 6 + hash(p * 11) * 9,
      vy: 5 + hash(p * 13) * 7,
      phase: hash(p * 17) * Math.PI * 2,
    }));

    const miniSchools = Array.from({ length: 18 }, (_, m) => ({
      x: 60 + hash(m * 13) * 340,
      y: 66 + hash(m * 17) * 124,
      vx: 16 + hash(m * 23) * 12,
      phase: hash(m * 29) * Math.PI * 2,
    }));

    const seahorses = [
      { x: 96, y: 158, phase: 0.4, color: "#fbbf24" },
      { x: 372, y: 144, phase: 2.2, color: "#fb7185" },
    ];

    const turtles = [
      { x: 110, y: 76, vx: 13, phase: 0.5, scale: 1.0 },
      { x: 340, y: 128, vx: -11, phase: 2.1, scale: 0.82 },
    ];

    const crab = { x: 240, dir: 1 };

    const pellets: Array<{ x: number; y: number; vx: number; vy: number; life: number }> = [];
    const ripples: Array<{ x: number; y: number; r: number; maxR: number; alpha: number }> = [];
    const iconPops: IconPop[] = [];

    dropFoodRef.current = (px: number, py: number) => {
      const count = 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        pellets.push({
          x: px + (Math.random() - 0.5) * 18,
          y: py + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 6,
          vy: 10 + Math.random() * 8,
          life: 16,
        });
      }
      ripples.push({ x: px, y: py, r: 2, maxR: 30, alpha: 0.92 });
      iconPops.push({
        x: px,
        y: py - 4,
        vy: 16,
        life: 1.4,
        kind: "sparkle",
        color: "#3ef2b2",
      });
    };

    // Pixel Icon Drawing Helpers (Heart, Star, Sparkle, Starfish)
    const drawPixelHeart = (x: number, y: number, color: string) => {
      const rx = Math.round(x);
      const ry = Math.round(y);
      ctx.fillStyle = color;
      ctx.fillRect(rx - 2, ry - 2, 2, 2);
      ctx.fillRect(rx + 1, ry - 2, 2, 2);
      ctx.fillRect(rx - 3, ry - 1, 7, 2);
      ctx.fillRect(rx - 2, ry + 1, 5, 1);
      ctx.fillRect(rx - 1, ry + 2, 3, 1);
      ctx.fillRect(rx, ry + 3, 1, 1);
    };

    const drawPixelStar = (x: number, y: number, color: string) => {
      const rx = Math.round(x);
      const ry = Math.round(y);
      ctx.fillStyle = color;
      ctx.fillRect(rx, ry - 3, 1, 7);
      ctx.fillRect(rx - 3, ry, 7, 1);
      ctx.fillRect(rx - 1, ry - 1, 3, 3);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(rx, ry, 1, 1);
    };

    const drawPixelSparkle = (x: number, y: number, color: string) => {
      const rx = Math.round(x);
      const ry = Math.round(y);
      ctx.fillStyle = color;
      ctx.fillRect(rx, ry - 2, 1, 5);
      ctx.fillRect(rx - 2, ry, 5, 1);
    };

    const drawStarfish = (x: number, y: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(x - 1, y - 4, 3, 8);
      ctx.fillRect(x - 4, y - 1, 9, 3);
      ctx.fillRect(x - 3, y + 2, 2, 2);
      ctx.fillRect(x + 2, y + 2, 2, 2);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(x, y, 1, 1);
    };

    const drawCrab = (x: number, t: number) => {
      const rx = Math.round(x);
      const ry = 247;
      const step = Math.round(Math.sin(t * 10) * 1.5);
      ctx.save();
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(rx - 5, ry - 3, 10, 5);
      ctx.fillRect(rx - 3, ry - 4, 6, 1);
      // Claws snapping
      const snap = Math.sin(t * 6) > 0 ? 1 : 0;
      ctx.fillStyle = "#f87171";
      ctx.fillRect(rx - 8, ry - 6 - snap, 3, 3);
      ctx.fillRect(rx + 5, ry - 6 - snap, 3, 3);
      // Legs
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(rx - 6, ry + 1 + step, 2, 2);
      ctx.fillRect(rx - 3, ry + 2 - step, 2, 2);
      ctx.fillRect(rx + 1, ry + 2 + step, 2, 2);
      ctx.fillRect(rx + 4, ry + 1 - step, 2, 2);
      // Eyes on stalks
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(rx - 3, ry - 6, 2, 2);
      ctx.fillRect(rx + 1, ry - 6, 2, 2);
      ctx.fillStyle = "#08121d";
      ctx.fillRect(rx - 2, ry - 6, 1, 1);
      ctx.fillRect(rx + 2, ry - 6, 1, 1);
      ctx.restore();
    };

    const drawTreasureChest = (x: number, y: number, t: number) => {
      const openAmt = Math.max(0, Math.sin(t * 1.1));
      ctx.save();
      // Base box
      ctx.fillStyle = "#78350f";
      ctx.fillRect(x - 14, y - 10, 28, 13);
      ctx.fillStyle = "#b45309";
      ctx.fillRect(x - 12, y - 8, 24, 9);
      // Gold trim & lock
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(x - 14, y - 10, 28, 2);
      ctx.fillRect(x - 14, y + 1, 28, 2);
      ctx.fillRect(x - 2, y - 9, 4, 5);
      // Lid lifting
      const lidOffset = Math.round(openAmt * 6);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(x - 14, y - 15 - lidOffset, 28, 6);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(x - 14, y - 15 - lidOffset, 28, 2);
      // Glowing gold treasure inside
      if (openAmt > 0.15) {
        ctx.fillStyle = "#fde047";
        ctx.fillRect(x - 10, y - 12, 20, 4);
        ctx.fillStyle = "#fef9c3";
        ctx.fillRect(x - 6, y - 13, 4, 2);
        ctx.fillRect(x + 2, y - 13, 5, 2);
        drawPixelSparkle(
          x + Math.sin(t * 4) * 9,
          y - 18 - ((t * 18) % 16),
          "#fef08a"
        );
      }
      ctx.restore();
    };

    const drawPearlClam = (x: number, y: number, t: number) => {
      const open = 0.5 + 0.5 * Math.sin(t * 1.4);
      ctx.save();
      ctx.fillStyle = "#f472b6";
      ctx.fillRect(x - 10, y - 3, 20, 6);
      ctx.fillStyle = "#db2777";
      ctx.fillRect(x - 8, y - 1, 16, 4);
      // Top shell
      const lift = Math.round(open * 5);
      ctx.fillStyle = "#f9a8d4";
      ctx.fillRect(x - 10, y - 7 - lift, 20, 5);
      ctx.fillStyle = "#fbcfe8";
      ctx.fillRect(x - 6, y - 8 - lift, 12, 2);
      // Glowing pearl
      if (open > 0.25) {
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(x - 3, y - 6, 6, 5);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x - 2, y - 5, 2, 2);
      }
      ctx.restore();
    };

    const drawSeaTurtle = (
      tu: (typeof turtles)[number],
      t: number
    ) => {
      ctx.save();
      ctx.translate(Math.round(tu.x), Math.round(tu.y));
      const facing = tu.vx >= 0 ? 1 : -1;
      ctx.scale(facing * tu.scale, tu.scale);
      const flap = Math.round(Math.sin(t * 4.2 + tu.phase) * 4);

      // Back flipper
      ctx.fillStyle = "#34d399";
      ctx.fillRect(-13, 1 - Math.round(flap * 0.4), 5, 3);
      // Shell
      ctx.fillStyle = "#065f46";
      ctx.fillRect(-10, -6, 18, 9);
      ctx.fillRect(-8, -8, 14, 3);
      ctx.fillStyle = "#10b981";
      ctx.fillRect(-7, -6, 5, 4);
      ctx.fillRect(0, -6, 5, 4);
      ctx.fillStyle = "#a7f3d0";
      ctx.fillRect(-9, 2, 16, 2);
      // Head
      ctx.fillStyle = "#34d399";
      ctx.fillRect(8, -4, 7, 5);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(12, -3, 2, 2);
      ctx.fillStyle = "#06131d";
      ctx.fillRect(13, -3, 1, 1);
      // Front flipper flapping
      ctx.fillStyle = "#6ee7b7";
      ctx.fillRect(1, 2, 5, 4 + Math.max(0, flap));
      ctx.fillRect(3, 3 + flap, 5, 3);

      ctx.restore();
    };

    const drawSeahorse = (sh: (typeof seahorses)[number], t: number) => {
      const x = Math.round(sh.x + Math.sin(t * 1.2 + sh.phase) * 5);
      const y = Math.round(sh.y + Math.cos(t * 2 + sh.phase) * 7);
      ctx.save();
      ctx.fillStyle = sh.color;
      ctx.fillRect(x, y - 7, 4, 4); // head
      ctx.fillRect(x + 4, y - 6, 3, 2); // snout
      ctx.fillRect(x - 1, y - 3, 5, 7); // belly
      ctx.fillRect(x, y + 4, 3, 4); // tail curl
      ctx.fillRect(x + 2, y + 6, 3, 2);
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(x - 3, y - 2, 2, 4); // fin flutter
      ctx.fillStyle = "#08121d";
      ctx.fillRect(x + 2, y - 6, 1, 1);
      ctx.restore();
    };

    const drawFish = (f: Fish, t: number, mode: SceneMode) => {
      ctx.save();
      ctx.translate(Math.round(f.x), Math.round(f.y));
      ctx.scale(f.facing * f.size, f.size);

      const wag = Math.sin(t * 7.8 + f.phase) * 3.2;
      const finWag = Math.cos(t * 6.2 + f.phase) * 1.6;

      let body = f.bodyColor;
      let accent = f.accentColor;
      let tail = f.tailColor;

      if (mode === "jellyfish") {
        body = "#2c3e75";
        accent = "#60a5fa";
        tail = "#93c5fd";
      } else if (mode === "cyber" || mode === "vaporwave") {
        body = f.phase > 3 ? "#e879f9" : "#22d3ee";
        accent = "#f472b6";
        tail = "#f5d0fe";
      } else if (mode === "submarine") {
        body = "#4ea898";
        accent = "#a7f3d0";
        tail = "#d1fae5";
      } else if (mode === "shipwreck") {
        body = "#64748b";
        accent = "#cbd5e1";
        tail = "#94a3b8";
      } else if (mode === "aurora") {
        body = f.phase > 3 ? "#2dd4bf" : "#93c5fd";
        accent = "#e0f2fe";
        tail = "#ffffff";
      }

      if (f.species === "angelfish") {
        // Tall graceful tropical angelfish
        ctx.fillStyle = accent;
        ctx.fillRect(-5, Math.round(-11 - finWag * 0.4), 6, 6);
        ctx.fillRect(-5, Math.round(5 + finWag * 0.4), 6, 6);
        ctx.fillStyle = tail;
        ctx.fillRect(-13, Math.round(-3 + wag * 0.5), 5, 6);
        ctx.fillStyle = body;
        ctx.fillRect(-8, -6, 15, 12);
        ctx.fillRect(5, -4, 4, 8);
        // Bold vertical stripes
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(-4, -6, 2, 12);
        ctx.fillRect(1, -6, 2, 12);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(5, -2, 2, 2);
        ctx.fillStyle = "#08121d";
        ctx.fillRect(6, -2, 1, 2);
      } else if (f.species === "betta") {
        // Long flowing veil-tail betta
        ctx.fillStyle = tail;
        ctx.fillRect(-18, Math.round(-7 + wag), 9, 5);
        ctx.fillRect(-20, Math.round(-2 + wag * 0.7), 10, 5);
        ctx.fillRect(-17, Math.round(3 + wag * 0.9), 8, 5);
        ctx.fillStyle = accent;
        ctx.fillRect(-7, Math.round(-8 - finWag * 0.5), 10, 4);
        ctx.fillRect(-6, Math.round(4 + finWag * 0.5), 9, 4);
        ctx.fillStyle = body;
        ctx.fillRect(-8, -4, 15, 8);
        ctx.fillRect(6, -3, 4, 6);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(6, -2, 2, 2);
        ctx.fillStyle = "#08121d";
        ctx.fillRect(7, -1, 1, 1);
      } else if (f.species === "lantern") {
        // Bioluminescent mini lantern / neon fish
        ctx.fillStyle = tail;
        ctx.fillRect(-10, Math.round(-3 + wag * 0.6), 4, 6);
        ctx.fillStyle = body;
        ctx.fillRect(-6, -3, 12, 6);
        ctx.fillStyle = "#3ef2b2";
        ctx.fillRect(-4, -1, 8, 2);
        // Glowing antenna lure
        ctx.fillStyle = "#fde047";
        ctx.fillRect(5, -6, 2, 3);
        ctx.fillRect(7, -7, 3, 3);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(3, -2, 2, 2);
        ctx.fillStyle = "#08121d";
        ctx.fillRect(4, -2, 1, 1);
      } else {
        // Classic Fancy Goldfish / Koi
        ctx.fillStyle = tail;
        ctx.fillRect(-13, Math.round(-4 + wag * 0.6), 5, 3);
        ctx.fillRect(-17, Math.round(-7 + wag), 6, 3);
        ctx.fillRect(-13, Math.round(1 + wag * 0.5), 5, 3);
        ctx.fillRect(-18, Math.round(3 + wag * 0.9), 6, 3);
        ctx.fillRect(-10, Math.round(-2 + wag * 0.3), 4, 4);

        ctx.fillStyle = accent;
        ctx.fillRect(-3, Math.round(-7 - finWag * 0.4), 7, 3);
        ctx.fillRect(-5, Math.round(-5 - finWag * 0.3), 9, 2);

        ctx.fillStyle = body;
        ctx.fillRect(-7, -4, 15, 8);
        ctx.fillRect(-5, -5, 11, 10);
        ctx.fillRect(6, -3, 4, 6);

        ctx.fillStyle = accent;
        ctx.fillRect(-3, -3, 7, 3);
        if (mode === "reef") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(-2, -5, 2, 10);
          ctx.fillRect(4, -4, 2, 8);
        } else if (mode === "koi") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(-5, -3, 5, 6);
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(1, -4, 5, 4);
        }

        ctx.fillStyle = tail;
        ctx.fillRect(-4, 3, 9, 2);
        ctx.fillRect(0, Math.round(2 + finWag * 0.6), 4, 3);

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(5, -2, 3, 3);
        ctx.fillStyle = "#08121d";
        ctx.fillRect(6, -1, 2, 2);
      }

      ctx.restore();
    };

    const drawJellyfish = (j: (typeof jellies)[number], t: number) => {
      const pulse = Math.sin(t * 2.4 + j.phase);
      const x = Math.round(j.x + Math.sin(t * 0.6 + j.phase) * 16);
      const y = Math.round(j.y + Math.cos(t * 0.9 + j.phase) * 12);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(j.scale, j.scale);

      ctx.fillStyle =
        j.hue === "#c084fc"
          ? "rgba(192,132,252,0.22)"
          : "rgba(56,189,248,0.22)";
      ctx.fillRect(-18, -14, 36, 26);

      const w = Math.round(12 + pulse * 2);
      ctx.fillStyle = j.hue;
      ctx.fillRect(-w, -8, w * 2, 10);
      ctx.fillRect(-w + 3, -12, (w - 3) * 2, 5);
      ctx.fillStyle = "#f5d0fe";
      ctx.fillRect(-w + 5, -10, (w - 5) * 2, 4);

      ctx.fillStyle = j.hue;
      for (let k = -3; k <= 3; k++) {
        const tx = k * 3;
        for (let seg = 0; seg < 6; seg++) {
          const sway = Math.round(Math.sin(t * 3 + j.phase + seg * 0.7 + k) * 2.4);
          ctx.fillRect(tx + sway, 2 + seg * 4, 2, 3);
        }
      }
      ctx.restore();
    };

    const drawShipwreck = (t: number) => {
      ctx.save();
      ctx.fillStyle = "#2b3f44";
      ctx.fillRect(140, 152, 196, 46);
      ctx.fillRect(122, 140, 52, 42);
      ctx.fillRect(306, 132, 48, 52);
      ctx.fillStyle = "#1c2b30";
      for (let py = 148; py < 194; py += 7) ctx.fillRect(130, py, 212, 2);
      ctx.fillStyle = "#24363c";
      ctx.fillRect(184, 58, 7, 94);
      ctx.fillRect(268, 42, 8, 110);
      ctx.fillRect(156, 86, 76, 4);
      ctx.fillRect(236, 72, 82, 4);
      ctx.fillStyle = "#3f8f6b";
      ctx.fillRect(182, 88, 12, 8);
      ctx.fillRect(266, 74, 14, 10);
      ctx.fillRect(160, 152, 30, 6);
      ctx.fillRect(280, 142, 36, 8);

      // Patrolling shark silhouette
      const shx = ((t * 24) % 600) - 60;
      const shy = 64 + Math.sin(t * 0.9) * 10;
      ctx.fillStyle = "#183345";
      ctx.fillRect(Math.round(shx), Math.round(shy), 34, 9);
      ctx.fillRect(Math.round(shx + 12), Math.round(shy - 7), 8, 7);
      ctx.fillRect(Math.round(shx - 10), Math.round(shy - 3), 10, 4);
      ctx.fillRect(Math.round(shx - 10), Math.round(shy + 7), 10, 4);
      ctx.restore();
    };

    const drawAurora = (t: number) => {
      ctx.save();
      for (let i = 0; i < 480; i += 6) {
        const wave = Math.sin(i * 0.025 + t * 1.1) * 18 + Math.cos(i * 0.015 - t * 0.7) * 10;
        const h = 38 + Math.sin(i * 0.04 + t * 1.5) * 16;
        ctx.fillStyle = "rgba(62, 242, 178, 0.22)";
        ctx.fillRect(i, Math.round(14 + wave * 0.4), 6, Math.round(h));
        ctx.fillStyle = "rgba(168, 85, 247, 0.16)";
        ctx.fillRect(i, Math.round(8 + wave * 0.3), 6, Math.round(h * 0.55));
      }
      // Floating iceberg silhouettes
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(46, 0, 74, 24);
      ctx.fillRect(62, 24, 42, 14);
      ctx.fillRect(346, 0, 86, 20);
      ctx.fillRect(366, 20, 46, 12);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(52, 0, 62, 10);
      ctx.fillRect(354, 0, 70, 9);
      ctx.restore();
    };

    const drawSakuraMoon = (t: number) => {
      ctx.save();
      // Giant glowing crescent moon
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(378, 56, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgb(34, 24, 68)";
      ctx.beginPath();
      ctx.arc(390, 50, 26, 0, Math.PI * 2);
      ctx.fill();

      // Floating warm sky lanterns
      for (let l = 0; l < 5; l++) {
        const lx = 60 + l * 74 + Math.sin(t * 0.8 + l) * 10;
        const ly = ((120 - t * (7 + l * 1.2) + l * 42) % 130 + 130) % 130;
        ctx.fillStyle = "rgba(251, 146, 60, 0.25)";
        ctx.fillRect(Math.round(lx) - 6, Math.round(ly) - 6, 16, 18);
        ctx.fillStyle = "#fb923c";
        ctx.fillRect(Math.round(lx) - 3, Math.round(ly) - 3, 10, 12);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(Math.round(lx) - 1, Math.round(ly) + 2, 6, 5);
      }

      // Drifting sakura petals
      ctx.fillStyle = "#fbcfe8";
      petals.forEach((pt) => {
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 2);
      });
      ctx.restore();
    };

    const drawAtlantis = (t: number) => {
      ctx.save();
      // Ancient marble columns
      const pillars = [
        { x: 54, h: 120 },
        { x: 108, h: 86 },
        { x: 374, h: 132 },
        { x: 422, h: 94 },
      ];
      pillars.forEach((pl) => {
        ctx.fillStyle = "#64748b";
        ctx.fillRect(pl.x, 246 - pl.h, 20, pl.h);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(pl.x + 3, 246 - pl.h, 4, pl.h);
        ctx.fillRect(pl.x + 11, 246 - pl.h, 3, pl.h);
        ctx.fillRect(pl.x - 4, 246 - pl.h, 28, 7);
        ctx.fillRect(pl.x - 4, 239, 28, 7);
      });

      // Glowing Atlantis crystal obelisk in center
      const glow = 0.5 + 0.5 * Math.sin(t * 3);
      ctx.fillStyle = `rgba(56, 189, 248, ${(0.18 + glow * 0.16).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(240, 178, 36 + glow * 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0ea5e9";
      ctx.beginPath();
      ctx.moveTo(240, 134);
      ctx.lineTo(254, 184);
      ctx.lineTo(240, 236);
      ctx.lineTo(226, 184);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#a5f3fc";
      ctx.fillRect(238, 152, 4, 58);
      ctx.restore();
    };

    const drawVaporwave = (t: number) => {
      ctx.save();
      // Retro 80s striped sun
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.arc(240, 96, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f472b6";
      ctx.fillRect(194, 96, 92, 44);
      // Horizontal retro slice lines
      ctx.fillStyle = "rgb(48, 26, 96)";
      for (let sy2 = 96; sy2 < 142; sy2 += 8) {
        ctx.fillRect(194, sy2, 92, 3);
      }

      // Perspective neon grid on seabed
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1;
      for (let gx = -80; gx <= 560; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(240 + (gx - 240) * 0.35, 198);
        ctx.lineTo(gx, 270);
        ctx.stroke();
      }
      const gridShift = (t * 16) % 14;
      for (let gy = 200; gy < 270; gy += 14) {
        ctx.beginPath();
        ctx.moveTo(0, Math.round(gy + gridShift));
        ctx.lineTo(480, Math.round(gy + gridShift));
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawCoralCastle = (t: number) => {
      ctx.save();
      // Fairytale pixel coral castle silhouette
      ctx.fillStyle = "#7e22ce";
      ctx.fillRect(178, 146, 124, 100);
      ctx.fillRect(160, 124, 34, 122);
      ctx.fillRect(286, 124, 34, 122);
      ctx.fillRect(220, 96, 40, 150);

      // Spires
      ctx.fillStyle = "#f472b6";
      const towers = [
        { cx: 177, top: 100, w: 20 },
        { cx: 240, top: 68, w: 24 },
        { cx: 303, top: 100, w: 20 },
      ];
      towers.forEach((tw, i) => {
        ctx.beginPath();
        ctx.moveTo(tw.cx, tw.top);
        ctx.lineTo(tw.cx + tw.w, tw.top + 28);
        ctx.lineTo(tw.cx - tw.w, tw.top + 28);
        ctx.closePath();
        ctx.fill();
        // Waving tiny pennant flag
        const wave = Math.round(Math.sin(t * 5 + i) * 2);
        ctx.fillStyle = "#fde047";
        ctx.fillRect(tw.cx, tw.top - 8, 2, 10);
        ctx.fillRect(tw.cx + 2, tw.top - 8 + wave, 9, 4);
        ctx.fillStyle = "#f472b6";
      });

      // Warm glowing castle windows
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(172, 146, 8, 12);
      ctx.fillRect(235, 118, 10, 14);
      ctx.fillRect(298, 146, 8, 12);
      ctx.fillRect(202, 174, 8, 12);
      ctx.fillRect(270, 174, 8, 12);
      // Arch gate
      ctx.fillStyle = "#3ef2b2";
      ctx.fillRect(228, 206, 24, 40);
      ctx.fillStyle = "#a7f3d0";
      ctx.fillRect(233, 212, 14, 34);
      ctx.restore();
    };

    const drawNeoTokyoOverlay = (t: number) => {
      ctx.save();
      ctx.fillStyle = "rgba(12, 8, 28, 0.55)";
      ctx.fillRect(0, 0, 480, 22);
      ctx.fillRect(0, 0, 18, 270);
      ctx.fillRect(462, 0, 18, 270);

      const pulse = 0.75 + Math.sin(t * 4) * 0.25;
      ctx.fillStyle = `rgba(232, 121, 249, ${pulse.toFixed(2)})`;
      ctx.fillRect(18, 20, 444, 2);
      ctx.fillStyle = "rgba(56, 189, 248, 0.85)";
      ctx.fillRect(18, 24, 444, 1);

      ctx.fillStyle = "#170f30";
      ctx.fillRect(390, 30, 62, 24);
      ctx.strokeStyle = "#e879f9";
      ctx.lineWidth = 2;
      ctx.strokeRect(390, 30, 62, 24);
      ctx.fillStyle = "#3ef2b2";
      ctx.fillRect(399, 38, 10, 8);
      ctx.fillRect(414, 38, 10, 8);
      ctx.fillRect(429, 38, 10, 8);
      ctx.restore();
    };

    const drawCozyKoiDeck = (t: number) => {
      ctx.save();
      ctx.fillStyle = "#7c5338";
      ctx.fillRect(416, 0, 64, 270);
      ctx.fillStyle = "#5d3b26";
      for (let y = 0; y < 270; y += 18) ctx.fillRect(416, y, 64, 2);
      ctx.fillStyle = "#9b6b49";
      ctx.fillRect(416, 0, 4, 270);

      // Warm glowing wooden lantern on deck
      ctx.fillStyle = "rgba(251, 191, 36, 0.22)";
      ctx.fillRect(428, 24, 36, 36);
      ctx.fillStyle = "#451a03";
      ctx.fillRect(438, 30, 16, 22);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(441, 34, 10, 14);

      const pads = [
        { x: 54, y: 66, r: 22 },
        { x: 94, y: 98, r: 16 },
        { x: 76, y: 184, r: 24 },
        { x: 132, y: 210, r: 15 },
      ];
      pads.forEach((pad, i) => {
        const bob = Math.sin(t * 1.6 + i) * 1.5;
        ctx.fillStyle = "#2f855a";
        ctx.beginPath();
        ctx.arc(pad.x, pad.y + bob, pad.r, 0.25, Math.PI * 2 - 0.25);
        ctx.lineTo(pad.x, pad.y + bob);
        ctx.fill();
        ctx.fillStyle = "#68d391";
        ctx.fillRect(pad.x - 6, Math.round(pad.y + bob - 4), 8, 3);
      });
      ctx.fillStyle = "#f9a8d4";
      ctx.fillRect(72, 178, 10, 8);
      ctx.fillStyle = "#fbcfe8";
      ctx.fillRect(74, 176, 6, 6);

      ctx.fillStyle = "#fbcfe8";
      petals.forEach((pt) => {
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 2);
      });
      ctx.restore();
    };

    const drawSubmarinePorthole = (t: number) => {
      ctx.save();
      // Gliding manta ray silhouette inside view
      const mx = ((t * 18) % 320) + 80;
      const my = 96 + Math.sin(t * 1.4) * 14;
      ctx.fillStyle = "rgba(15, 58, 72, 0.85)";
      ctx.beginPath();
      ctx.moveTo(mx + 16, my);
      ctx.lineTo(mx, my - 14);
      ctx.lineTo(mx - 12, my);
      ctx.lineTo(mx, my + 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(Math.round(mx - 26), Math.round(my), 14, 2);

      // Sonar ring
      ctx.strokeStyle = "rgba(62, 242, 178, 0.2)";
      ctx.lineWidth = 2;
      const sweepR = ((t * 36) % 120) + 12;
      ctx.beginPath();
      ctx.arc(240, 135, sweepR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#0b1721";
      ctx.beginPath();
      ctx.rect(0, 0, 480, 270);
      ctx.arc(240, 135, 122, 0, Math.PI * 2, true);
      ctx.fill("evenodd");

      ctx.strokeStyle = "#2b4252";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(240, 135, 122, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#48687d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(240, 135, 117, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#5c8096";
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        ctx.fillRect(
          Math.round(240 + Math.cos(ang) * 123) - 2,
          Math.round(135 + Math.sin(ang) * 123) - 2,
          4,
          4
        );
      }
      ctx.restore();
    };

    const applyBayerDither = (cfg: PresetConfig) => {
      const img = ctx.getImageData(0, 0, W, H);
      const data = img.data;
      const spread = cfg.ditherSpread;
      const step = 255 / (cfg.colorLevels - 1);

      for (let y = 0; y < H; y++) {
        const rowOff = (y & 3) << 2;
        let idx = y * W * 4;
        for (let x = 0; x < W; x++) {
          const threshold = BAYER_OFFSET[rowOff + (x & 3)] * spread;
          let r = data[idx] + threshold;
          let g = data[idx + 1] + threshold;
          let bl = data[idx + 2] + threshold;
          r = r < 0 ? 0 : r > 255 ? 255 : r;
          g = g < 0 ? 0 : g > 255 ? 255 : g;
          bl = bl < 0 ? 0 : bl > 255 ? 255 : bl;
          data[idx] = Math.round(r / step) * step;
          data[idx + 1] = Math.round(g / step) * step;
          data[idx + 2] = Math.round(bl / step) * step;
          idx += 4;
        }
      }
      displayCtx.putImageData(img, 0, 0);
    };

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      while (fishList.length < fishCountRef.current) {
        fishList.push(createFish(fishList.length));
      }
      while (fishList.length > fishCountRef.current) {
        fishList.pop();
      }

      // Pellets
      for (let i = pellets.length - 1; i >= 0; i--) {
        const p = pellets[i];
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(elapsed * 4 + i) * 3) * dt;
        p.life -= dt;
        if (p.y > 248) {
          p.y = 248;
          p.vy = 0;
          p.vx = 0;
        }
        if (p.life <= 0) pellets.splice(i, 1);
      }

      // Ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        rp.r += 34 * dt;
        rp.alpha -= 1.2 * dt;
        if (rp.alpha <= 0 || rp.r >= rp.maxR) ripples.splice(r, 1);
      }

      // Floating icon pops (hearts & stars)
      for (let ip = iconPops.length - 1; ip >= 0; ip--) {
        const pop = iconPops[ip];
        pop.y -= pop.vy * dt;
        pop.x += Math.sin(elapsed * 5 + ip) * 6 * dt;
        pop.life -= dt;
        if (pop.life <= 0) iconPops.splice(ip, 1);
      }

      // Bubbles
      bubbles.forEach((bu, b) => {
        bu.y -= bu.vy * dt;
        bu.x += Math.sin(elapsed * 2.5 + bu.wobble) * 5 * dt;
        if (bu.y < 4) {
          bu.y = 246;
          bu.x =
            b < 10
              ? 28 + Math.random() * 28
              : b < 18
              ? 210 + Math.random() * 48
              : 382 + Math.random() * 72;
        }
      });

      // Ambient sparkles
      sparkles.forEach((sp) => {
        sp.y -= sp.vy * dt;
        sp.x += Math.sin(elapsed * 1.4 + sp.phase) * 4 * dt;
        if (sp.y < 10) sp.y = 232;
      });

      // Petals
      petals.forEach((pt) => {
        pt.x += (pt.vx + Math.sin(elapsed * 1.5 + pt.phase) * 4) * dt;
        pt.y += pt.vy * dt;
        if (pt.x > 480) pt.x = -4;
        if (pt.y > 270) pt.y = -4;
      });

      // Mini schools
      miniSchools.forEach((sf) => {
        sf.x += sf.vx * dt;
        sf.y += Math.sin(elapsed * 3 + sf.phase) * 5 * dt;
        if (sf.x > 492) sf.x = -12;
      });

      // Sea turtles
      turtles.forEach((tu) => {
        tu.x += tu.vx * dt;
        tu.y += Math.sin(elapsed * 1.3 + tu.phase) * 5 * dt;
        if (tu.x > 505) tu.vx = -Math.abs(tu.vx);
        if (tu.x < -25) tu.vx = Math.abs(tu.vx);
      });

      // Seabed crab
      crab.x += crab.dir * 16 * dt;
      if (crab.x > 360) crab.dir = -1;
      if (crab.x < 120) crab.dir = 1;

      // Fish steering
      fishList.forEach((f, fi) => {
        let nearest: (typeof pellets)[number] | null = null;
        let nearestDist = 195;
        for (const pe of pellets) {
          const d = Math.hypot(pe.x - f.x, pe.y - f.y);
          if (d < nearestDist) {
            nearestDist = d;
            nearest = pe;
          }
        }

        if (nearest) {
          const fdx = nearest.x - f.x;
          const fdy = nearest.y - f.y;
          const len = Math.max(1, Math.hypot(fdx, fdy));
          const boost = f.speed * 2.2;
          f.vx += ((fdx / len) * boost - f.vx) * Math.min(1, dt * 4.5);
          f.vy += ((fdy / len) * boost - f.vy) * Math.min(1, dt * 4.5);
          if (len < 11) {
            const idxP = pellets.indexOf(nearest);
            if (idxP !== -1) pellets.splice(idxP, 1);
            ripples.push({ x: f.x, y: f.y, r: 2, maxR: 16, alpha: 0.78 });
            iconPops.push({
              x: f.x,
              y: f.y - 8,
              vy: 18,
              life: 1.3,
              kind: fi % 2 === 0 ? "heart" : "star",
              color: fi % 2 === 0 ? "#fb7185" : "#fde047",
            });
          }
        } else {
          f.wanderAngle += Math.sin(elapsed * 0.7 + f.phase) * 0.85 * dt;
          let desiredVx = Math.cos(f.wanderAngle) * f.speed;
          let desiredVy =
            Math.sin(f.wanderAngle * 1.3 + f.phase) * (f.speed * 0.34);

          fishList.forEach((other, oi) => {
            if (oi === fi) return;
            const sdx = f.x - other.x;
            const sdy = f.y - other.y;
            const sdist = Math.hypot(sdx, sdy);
            if (sdist > 0 && sdist < 24) {
              desiredVx += (sdx / sdist) * 14;
              desiredVy += (sdy / sdist) * 10;
            }
          });

          if (f.x < 34) desiredVx += 24;
          if (f.x > 446) desiredVx -= 24;
          if (f.y < 28) desiredVy += 18;
          if (f.y > 214) desiredVy -= 22;

          f.vx += (desiredVx - f.vx) * Math.min(1, dt * 1.8);
          f.vy += (desiredVy - f.vy) * Math.min(1, dt * 1.8);
        }

        f.x += f.vx * dt;
        f.y += f.vy * dt + Math.sin(elapsed * 2.4 + f.phase) * 4 * dt;
        if (Math.abs(f.vx) > 2) f.facing = f.vx >= 0 ? 1 : -1;
        f.x = Math.max(18, Math.min(462, f.x));
        f.y = Math.max(20, Math.min(228, f.y));
      });

      const cfg = PRESETS[presetRef.current] || PRESETS["classic-goldfish"];
      const mode = cfg.mode;

      ctx.save();
      ctx.scale(sx, sy);

      // 1. Water gradient
      const grad = ctx.createLinearGradient(0, 0, 0, 270);
      grad.addColorStop(0, rgb(cfg.bgTop));
      grad.addColorStop(0.55, rgb(cfg.bgMid));
      grad.addColorStop(1, rgb(cfg.bgBot));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 480, 270);

      // 2. Light shafts
      for (let s = 0; s < 5; s++) {
        const ldx = 55 + s * 92 + Math.sin(elapsed * 0.5 + s) * 14;
        ctx.fillStyle =
          mode === "jellyfish" || mode === "sakura-moon"
            ? "rgba(129, 140, 248, 0.05)"
            : "rgba(255, 255, 255, 0.08)";
        ctx.beginPath();
        ctx.moveTo(ldx, 0);
        ctx.lineTo(ldx + 26, 0);
        ctx.lineTo(ldx + 68, 270);
        ctx.lineTo(ldx + 22, 270);
        ctx.closePath();
        ctx.fill();
      }

      // 3. Background landmarks per theme
      if (mode === "shipwreck") drawShipwreck(elapsed);
      if (mode === "aurora") drawAurora(elapsed);
      if (mode === "sakura-moon") drawSakuraMoon(elapsed);
      if (mode === "atlantis") drawAtlantis(elapsed);
      if (mode === "vaporwave") drawVaporwave(elapsed);
      if (mode === "castle") drawCoralCastle(elapsed);

      // 4. Seaweed
      seaweeds.forEach((sw) => {
        for (let bl = 0; bl < sw.blades; bl++) {
          const bx = sw.x + (bl - 1) * 5;
          const bh = sw.height - bl * 8;
          ctx.fillStyle = bl % 2 === 0 ? rgb(cfg.weedA) : rgb(cfg.weedB);
          const segs = Math.floor(bh / 5);
          for (let sg = 0; sg < segs; sg++) {
            const ratio = sg / Math.max(1, segs);
            const sway =
              Math.sin(elapsed * 1.9 + sw.phase + ratio * 2.4 + bl) *
              (6 * ratio);
            ctx.fillRect(
              Math.round(bx + sway),
              Math.round(248 - sg * 5),
              sw.thickness,
              6
            );
          }
        }
      });

      // 5. Corals for reef / lagoon / castle
      if (mode === "reef" || mode === "lagoon" || mode === "castle") {
        corals.forEach((co) => {
          ctx.fillStyle = co.color;
          ctx.fillRect(co.x - 4, co.y - co.h, 8, co.h);
          ctx.fillRect(co.x - 14, co.y - Math.round(co.h * 0.72), 10, 6);
          ctx.fillRect(
            co.x - 14,
            co.y - Math.round(co.h * 0.95),
            6,
            Math.round(co.h * 0.3)
          );
          ctx.fillRect(co.x + 4, co.y - Math.round(co.h * 0.6), 10, 6);
          ctx.fillRect(
            co.x + 8,
            co.y - Math.round(co.h * 0.85),
            6,
            Math.round(co.h * 0.3)
          );
          ctx.fillStyle = co.accent;
          ctx.fillRect(co.x - 3, co.y - co.h, 6, 4);
        });
      }

      // 6. Seabed gravel & rocks
      const sandGrad = ctx.createLinearGradient(0, 240, 0, 270);
      sandGrad.addColorStop(0, rgb(cfg.sandTop));
      sandGrad.addColorStop(1, rgb(cfg.sandBot));
      ctx.fillStyle = sandGrad;
      ctx.fillRect(0, 246, 480, 24);

      ctx.fillStyle = "rgba(255,255,255,0.16)";
      for (let gx = 4; gx < 480; gx += 7) {
        ctx.fillRect(gx, 248 + Math.floor(hash(gx) * 18), 2, 2);
      }

      rocks.forEach((rock) => {
        ctx.fillStyle = rgb(cfg.rockA);
        ctx.beginPath();
        ctx.ellipse(rock.x, rock.y, rock.rx, rock.ry, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = rgb(cfg.rockB);
        ctx.beginPath();
        ctx.ellipse(
          rock.x - 4,
          rock.y - 3,
          rock.rx * 0.65,
          rock.ry * 0.55,
          0,
          Math.PI,
          0
        );
        ctx.fill();
      });

      // 7. Charming seabed props & pixel icons
      if (mode === "goldfish" || mode === "shipwreck") {
        drawTreasureChest(232, 248, elapsed);
      }
      if (mode === "reef" || mode === "lagoon" || mode === "goldfish") {
        drawPearlClam(318, 250, elapsed);
        drawStarfish(154, 256, "#fb7185");
        drawStarfish(374, 258, "#f59e0b");
      }
      if (mode !== "koi" && mode !== "vaporwave") {
        drawCrab(crab.x, elapsed);
      }

      // 8. Ambient pixel sparkles & star icons
      sparkles.forEach((sp, i) => {
        const blink = Math.sin(elapsed * 3.4 + sp.phase);
        if (blink > 0.15) {
          const color =
            mode === "castle" || mode === "sakura-moon" || mode === "vaporwave"
              ? i % 2 === 0
                ? "#fde047"
                : "#f9a8d4"
              : "#a5f3fc";
          if (sp.kind === "star") drawPixelStar(sp.x, sp.y, color);
          else drawPixelSparkle(sp.x, sp.y, color);
        }
      });

      // 9. Bubbles
      bubbles.forEach((bub) => {
        ctx.fillStyle = "rgba(220, 248, 255, 0.72)";
        ctx.fillRect(Math.round(bub.x), Math.round(bub.y), bub.r * 2, bub.r * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(bub.x), Math.round(bub.y), 1, 1);
      });

      // 10. Companion creatures (Sea turtles, seahorses, jellyfish, schools)
      if (
        mode === "goldfish" ||
        mode === "reef" ||
        mode === "atlantis" ||
        mode === "lagoon"
      ) {
        drawSeaTurtle(turtles[0], elapsed);
        if (mode === "lagoon") drawSeaTurtle(turtles[1], elapsed);
      }

      if (
        mode === "atlantis" ||
        mode === "submarine" ||
        mode === "cyber" ||
        mode === "castle"
      ) {
        seahorses.forEach((sh) => drawSeahorse(sh, elapsed));
      }

      if (mode === "jellyfish" || mode === "castle") {
        jellies.forEach((j) => drawJellyfish(j, elapsed));
      }

      if (mode === "shipwreck" || mode === "lagoon" || mode === "aurora") {
        ctx.fillStyle = mode === "aurora" ? "#bae6fd" : "#cbd5e1";
        miniSchools.forEach((ms) => {
          ctx.fillRect(Math.round(ms.x), Math.round(ms.y), 5, 2);
          ctx.fillRect(Math.round(ms.x - 2), Math.round(ms.y - 1), 2, 4);
        });
      }

      // 11. Fish food pellets
      pellets.forEach((pe) => {
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(Math.round(pe.x), Math.round(pe.y), 3, 3);
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(Math.round(pe.x), Math.round(pe.y), 1, 1);
      });

      // 12. Animated multi-species fish
      fishList.forEach((f) => drawFish(f, elapsed, mode));

      // 13. Floating happy hearts & stars when fish eat
      iconPops.forEach((pop) => {
        if (pop.kind === "heart") drawPixelHeart(pop.x, pop.y, pop.color);
        else if (pop.kind === "star") drawPixelStar(pop.x, pop.y, pop.color);
        else drawPixelSparkle(pop.x, pop.y, pop.color);
      });

      // 14. Ripples
      ripples.forEach((rp) => {
        ctx.strokeStyle = `rgba(186, 244, 255, ${Math.max(0, rp.alpha).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(
          Math.round(rp.x),
          Math.round(rp.y),
          Math.round(rp.r),
          Math.round(rp.r * 0.55),
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      });

      // 15. Foreground overlays
      if (mode === "cyber") drawNeoTokyoOverlay(elapsed);
      if (mode === "koi") drawCozyKoiDeck(elapsed);
      if (mode === "submarine") drawSubmarinePorthole(elapsed);

      ctx.restore();

      if (ditherRef.current) {
        applyBayerDither(cfg);
      } else {
        displayCtx.drawImage(sceneCanvas, 0, 0);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [width, height]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive || !canvasRef.current || !dropFoodRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = Math.max(8, Math.min(472, ((e.clientX - rect.left) / rect.width) * 480));
    const py = Math.max(8, Math.min(244, ((e.clientY - rect.top) / rect.height) * 270));
    dropFoodRef.current(px, py);
    onInteract?.();
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onPointerDown={handlePointerDown}
      className={`pixelated block w-full h-full object-cover ${
        interactive ? "cursor-crosshair" : ""
      } ${className}`}
      style={{ imageRendering: "pixelated" }}
    />
  );
}
