import type { ScenePreset } from "./themes";

interface StandaloneOptions {
  themeName?: string;
  preset?: ScenePreset;
}

/**
 * Generates a 100% self-contained, zero-dependency, single-file HTML5 live wallpaper
 * with real-time 4x4 Bayer Matrix ordered dithering, 13 theme presets, multi-species
 * pixel fish, sea turtles, seahorses, crab, treasure chest, pearl clam, happy pixel
 * heart/star icons, click-to-feed physics, and hidden 'H' keyboard shortcut panel.
 */
export function generateStandaloneWallpaperHTML(
  options: StandaloneOptions = {}
): string {
  const themeName = options.themeName || "Classic Goldfish Dither";
  const initialPreset = options.preset || "classic-goldfish";

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>AQUAPIXEL — ${escapeHtml(themeName)}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; user-select: none; -webkit-user-select: none; }
  html, body {
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #050f18;
    font-family: "Courier New", Consolas, monospace;
    cursor: crosshair;
  }
  #screen {
    display: block;
    width: 100vw;
    height: 100vh;
    object-fit: cover;
    image-rendering: -moz-crisp-edges;
    image-rendering: -webkit-crisp-edges;
    image-rendering: pixelated;
    image-rendering: crisp-edges;
  }
  #hud {
    position: fixed;
    right: 16px;
    bottom: 16px;
    z-index: 50;
    background: rgba(7, 19, 29, 0.88);
    border: 1px solid rgba(62, 242, 178, 0.48);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.58), 0 0 18px rgba(62, 242, 178, 0.16);
    border-radius: 10px;
    padding: 12px 14px;
    color: #e6f4f8;
    width: 295px;
    backdrop-filter: blur(8px);
    transition: opacity 0.2s ease, transform 0.2s ease;
    cursor: default;
  }
  #hud.hidden {
    opacity: 0;
    pointer-events: none;
    transform: translateY(10px);
  }
  .hud-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(56, 189, 248, 0.22);
  }
  .hud-title {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #3ef2b2;
  }
  .hud-sub {
    font-size: 10px;
    color: #8ab4cc;
  }
  .hud-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    margin-top: 8px;
  }
  .hud-label {
    font-size: 11px;
    color: #b7d4e5;
  }
  .btn-group {
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
  }
  button.hud-btn, select.hud-select {
    background: #0e2030;
    color: #e6f4f8;
    border: 1px solid #1e3a52;
    border-radius: 6px;
    padding: 4px 8px;
    font-size: 11px;
    font-family: inherit;
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s, color 0.15s;
  }
  select.hud-select {
    max-width: 168px;
  }
  button.hud-btn:hover, select.hud-select:hover {
    border-color: #3ef2b2;
    color: #3ef2b2;
  }
  button.hud-btn.active {
    background: #3ef2b2;
    color: #05161a;
    border-color: #3ef2b2;
    font-weight: 700;
  }
  .hud-foot {
    margin-top: 10px;
    padding-top: 7px;
    border-top: 1px solid rgba(56, 189, 248, 0.16);
    font-size: 10px;
    color: #7da6bd;
    line-height: 1.45;
  }
  .kbd {
    display: inline-block;
    padding: 1px 4px;
    border-radius: 3px;
    background: #132a3e;
    border: 1px solid #264c6b;
    color: #38bdf8;
    font-weight: 700;
  }
</style>
</head>
<body>
<canvas id="screen" width="480" height="270" aria-label="AQUAPIXEL Live Wallpaper"></canvas>

<div id="hud" class="hidden" role="region" aria-label="Pengaturan Akuarium">
  <div class="hud-head">
    <div>
      <div class="hud-title">AQUAPIXEL ENGINE v2</div>
      <div class="hud-sub" id="hudThemeLabel">${escapeHtml(themeName)}</div>
    </div>
    <button class="hud-btn" id="btnCloseHud" title="Tutup (H)">✕</button>
  </div>

  <div class="hud-row">
    <span class="hud-label">Palet Tema</span>
    <select class="hud-select" id="selectPreset">
      <option value="classic-goldfish">Classic Goldfish Dither</option>
      <option value="midnight-ocean">Midnight Ocean</option>
      <option value="golden-reef">Golden Reef</option>
      <option value="neo-tokyo-aquarium">Neo Tokyo Aquarium</option>
      <option value="cozy-koi-pond">Cozy Koi Pond</option>
      <option value="submarine-view">Submarine View</option>
      <option value="sunken-ship">Sunken Ship</option>
      <option value="aurora-arctic">Aurora Arctic Sea</option>
      <option value="sakura-moon-bay">Sakura Moon Bay</option>
      <option value="atlantis-ruins">Atlantis Ruins</option>
      <option value="vaporwave-tank">Retro Vaporwave Tank</option>
      <option value="emerald-turtle-lagoon">Emerald Turtle Lagoon</option>
      <option value="starlight-coral-castle">Starlight Coral Castle</option>
    </select>
  </div>

  <div class="hud-row">
    <span class="hud-label">Jumlah Ikan (<span id="fishCountLabel">9</span>)</span>
    <div class="btn-group">
      <button class="hud-btn" id="btnFishMinus">−</button>
      <button class="hud-btn" id="btnFishPlus">+</button>
    </div>
  </div>

  <div class="hud-row">
    <span class="hud-label">Ikon &amp; Kilau Pixel</span>
    <button class="hud-btn active" id="btnSparkles">AKTIF</button>
  </div>

  <div class="hud-row">
    <span class="hud-label">4×4 Bayer Dither</span>
    <button class="hud-btn active" id="btnDither">AKTIF</button>
  </div>

  <div class="hud-row">
    <span class="hud-label">Layar Penuh</span>
    <button class="hud-btn" id="btnFullscreen">Fullscreen (F)</button>
  </div>

  <div class="hud-foot">
    Klik di mana saja untuk memberi makan ikan (ikan memunculkan ikon ♥ &amp; ★!).<br/>
    Tekan <span class="kbd">H</span> panel · <span class="kbd">F</span> layar penuh · <span class="kbd">←</span>/<span class="kbd">→</span> ganti tema.
  </div>
</div>

<script>
(function () {
  "use strict";

  var W = 480;
  var H = 270;

  var displayCanvas = document.getElementById("screen");
  var displayCtx = displayCanvas.getContext("2d", { alpha: false });
  displayCtx.imageSmoothingEnabled = false;

  var sceneCanvas = document.createElement("canvas");
  sceneCanvas.width = W;
  sceneCanvas.height = H;
  var ctx = sceneCanvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;

  var BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var BAYER_OFFSET = new Float32Array(16);
  for (var b = 0; b < 16; b++) {
    BAYER_OFFSET[b] = BAYER4[b] / 16 - 0.46875;
  }

  var PRESETS = {
    "classic-goldfish": { name: "Classic Goldfish Dither", bgTop: [195,232,245], bgMid: [54,134,186], bgBot: [10,42,74], sandTop: [102,122,146], sandBot: [36,48,70], rockA: [48,66,94], rockB: [78,98,130], weedA: [38,148,106], weedB: [76,206,146], ditherSpread: 32, colorLevels: 6, mode: "goldfish" },
    "midnight-ocean": { name: "Midnight Ocean", bgTop: [18,38,84], bgMid: [8,18,46], bgBot: [4,8,22], sandTop: [22,32,62], sandBot: [9,13,28], rockA: [18,24,52], rockB: [42,52,98], weedA: [40,74,152], weedB: [108,144,252], ditherSpread: 26, colorLevels: 6, mode: "jellyfish" },
    "golden-reef": { name: "Golden Reef", bgTop: [118,230,246], bgMid: [30,158,200], bgBot: [12,82,122], sandTop: [220,194,138], sandBot: [158,128,82], rockA: [118,86,110], rockB: [172,122,138], weedA: [36,174,120], weedB: [92,232,160], ditherSpread: 28, colorLevels: 7, mode: "reef" },
    "neo-tokyo-aquarium": { name: "Neo Tokyo Aquarium", bgTop: [62,26,108], bgMid: [22,24,72], bgBot: [10,14,38], sandTop: [50,38,96], sandBot: [18,18,46], rockA: [40,28,76], rockB: [92,56,146], weedA: [28,202,186], weedB: [224,92,252], ditherSpread: 30, colorLevels: 6, mode: "cyber" },
    "cozy-koi-pond": { name: "Cozy Koi Pond", bgTop: [58,126,108], bgMid: [30,84,74], bgBot: [14,46,44], sandTop: [64,88,76], sandBot: [28,42,38], rockA: [88,92,86], rockB: [134,136,126], weedA: [58,146,86], weedB: [108,196,118], ditherSpread: 26, colorLevels: 7, mode: "koi" },
    "submarine-view": { name: "Submarine View", bgTop: [70,182,186], bgMid: [22,108,128], bgBot: [8,42,58], sandTop: [36,74,82], sandBot: [16,34,42], rockA: [26,56,68], rockB: [54,96,108], weedA: [30,140,96], weedB: [78,202,136], ditherSpread: 28, colorLevels: 6, mode: "submarine" },
    "sunken-ship": { name: "Sunken Ship", bgTop: [52,138,162], bgMid: [20,74,98], bgBot: [8,30,46], sandTop: [72,96,100], sandBot: [28,44,52], rockA: [34,52,60], rockB: [62,84,90], weedA: [42,122,88], weedB: [88,174,122], ditherSpread: 30, colorLevels: 6, mode: "shipwreck" },
    "aurora-arctic": { name: "Aurora Arctic Sea", bgTop: [16,46,74], bgMid: [18,92,122], bgBot: [10,34,62], sandTop: [128,188,212], sandBot: [58,102,134], rockA: [64,118,148], rockB: [136,204,230], weedA: [42,178,166], weedB: [110,240,218], ditherSpread: 26, colorLevels: 7, mode: "aurora" },
    "sakura-moon-bay": { name: "Sakura Moon Bay", bgTop: [34,24,68], bgMid: [42,46,98], bgBot: [16,24,54], sandTop: [78,64,98], sandBot: [32,28,52], rockA: [48,38,72], rockB: [88,66,114], weedA: [72,116,136], weedB: [236,148,198], ditherSpread: 26, colorLevels: 7, mode: "sakura-moon" },
    "atlantis-ruins": { name: "Atlantis Ruins", bgTop: [54,168,198], bgMid: [22,92,136], bgBot: [10,38,72], sandTop: [152,164,154], sandBot: [72,88,92], rockA: [84,108,120], rockB: [136,168,178], weedA: [36,164,138], weedB: [82,232,198], ditherSpread: 28, colorLevels: 7, mode: "atlantis" },
    "vaporwave-tank": { name: "Retro Vaporwave Tank", bgTop: [98,28,122], bgMid: [48,26,96], bgBot: [18,14,56], sandTop: [118,42,142], sandBot: [38,16,72], rockA: [76,30,108], rockB: [168,64,196], weedA: [34,214,224], weedB: [244,114,216], ditherSpread: 28, colorLevels: 7, mode: "vaporwave" },
    "emerald-turtle-lagoon": { name: "Emerald Turtle Lagoon", bgTop: [118,238,208], bgMid: [28,162,142], bgBot: [10,74,78], sandTop: [212,196,144], sandBot: [138,122,82], rockA: [52,104,96], rockB: [88,152,136], weedA: [32,168,110], weedB: [96,236,156], ditherSpread: 26, colorLevels: 7, mode: "lagoon" },
    "starlight-coral-castle": { name: "Starlight Coral Castle", bgTop: [54,48,124], bgMid: [34,72,142], bgBot: [16,32,78], sandTop: [164,142,178], sandBot: [82,64,108], rockA: [96,74,134], rockB: [152,118,196], weedA: [64,178,164], weedB: [248,174,216], ditherSpread: 26, colorLevels: 7, mode: "castle" }
  };

  var PRESET_KEYS = Object.keys(PRESETS);
  var currentPresetKey = PRESETS["${initialPreset}"] ? "${initialPreset}" : "classic-goldfish";
  var ditherEnabled = true;
  var sparklesEnabled = true;
  var targetFishCount = 9;

  function hash(n) {
    var s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }
  function rgb(arr) { return "rgb(" + arr[0] + "," + arr[1] + "," + arr[2] + ")"; }

  var fishList = [], seaweeds = [], rocks = [], corals = [], bubbles = [];
  var sparkles = [], jellies = [], petals = [], miniSchools = [], seahorses = [], turtles = [];
  var crab = { x: 240, dir: 1 };
  var pellets = [], ripples = [], iconPops = [];

  function createFish(index) {
    var facing = Math.random() < 0.5 ? 1 : -1;
    var palettes = [
      ["#ff5c28", "#ff9b42", "#fff4ea"],
      ["#f59e0b", "#fde047", "#ffffff"],
      ["#ef4444", "#ffffff", "#fecaca"],
      ["#fb7185", "#fdba74", "#fff1f2"],
      ["#38bdf8", "#fef08a", "#e0f2fe"],
      ["#c084fc", "#f472b6", "#fae8ff"],
      ["#34d399", "#a7f3d0", "#ecfdf5"]
    ];
    var speciesList = ["goldfish", "angelfish", "goldfish", "betta", "lantern"];
    var colors = palettes[index % palettes.length];
    return {
      x: 42 + Math.random() * 396,
      y: 34 + Math.random() * 162,
      vx: facing * (15 + Math.random() * 14),
      vy: (Math.random() - 0.5) * 6,
      speed: 19 + Math.random() * 13,
      size: 0.78 + Math.random() * 0.44,
      phase: Math.random() * Math.PI * 2,
      wanderAngle: Math.random() * Math.PI * 2,
      bodyColor: colors[0],
      accentColor: colors[1],
      tailColor: colors[2],
      facing: facing,
      species: speciesList[index % speciesList.length]
    };
  }

  function initWorld() {
    fishList = [];
    for (var i = 0; i < targetFishCount; i++) fishList.push(createFish(i));

    var weedPos = [18, 36, 56, 82, 114, 152, 214, 332, 376, 412, 444, 464];
    seaweeds = [];
    for (var w = 0; w < weedPos.length; w++) {
      seaweeds.push({
        x: weedPos[w] + (hash(w * 3) - 0.5) * 10,
        height: 44 + Math.floor(hash(w * 7 + 2) * 76),
        phase: hash(w * 11) * Math.PI * 2,
        blades: 2 + Math.floor(hash(w * 13) * 3),
        thickness: 2 + Math.floor(hash(w * 17) * 2)
      });
    }

    rocks = [
      { x: 52, y: 246, rx: 38, ry: 18 }, { x: 118, y: 250, rx: 46, ry: 20 },
      { x: 186, y: 252, rx: 30, ry: 14 }, { x: 312, y: 250, rx: 40, ry: 18 },
      { x: 392, y: 248, rx: 52, ry: 22 }, { x: 454, y: 252, rx: 32, ry: 15 }
    ];
    corals = [
      { x: 64, y: 242, h: 38, color: "#fb923c", accent: "#fde047" },
      { x: 148, y: 246, h: 30, color: "#f472b6", accent: "#fbcfe8" },
      { x: 348, y: 244, h: 44, color: "#f97316", accent: "#fed7aa" },
      { x: 426, y: 245, h: 32, color: "#a855f7", accent: "#e9d5ff" }
    ];

    bubbles = [];
    for (var bu = 0; bu < 28; bu++) {
      bubbles.push({
        x: bu < 10 ? 28 + Math.random() * 28 : bu < 18 ? 210 + Math.random() * 48 : 382 + Math.random() * 72,
        y: Math.random() * H,
        r: Math.random() < 0.72 ? 1 : 2,
        vy: 14 + Math.random() * 20,
        wobble: Math.random() * Math.PI * 2
      });
    }

    sparkles = [];
    for (var sp = 0; sp < 24; sp++) {
      sparkles.push({
        x: Math.random() * W,
        y: 16 + Math.random() * 210,
        phase: Math.random() * Math.PI * 2,
        vy: 4 + Math.random() * 6,
        kind: sp % 3 === 0 ? "star" : "sparkle"
      });
    }

    jellies = [];
    for (var j = 0; j < 4; j++) {
      jellies.push({
        x: 75 + j * 105 + Math.random() * 24,
        y: 55 + (j % 2) * 52,
        phase: j * 1.4,
        scale: 0.78 + (j % 2) * 0.34,
        hue: j % 2 === 0 ? "#c084fc" : "#38bdf8"
      });
    }

    petals = [];
    for (var p = 0; p < 22; p++) {
      petals.push({ x: Math.random() * W, y: Math.random() * H, vx: 6 + Math.random() * 9, vy: 5 + Math.random() * 7, phase: Math.random() * Math.PI * 2 });
    }

    miniSchools = [];
    for (var m = 0; m < 18; m++) {
      miniSchools.push({ x: 60 + Math.random() * 340, y: 66 + Math.random() * 124, vx: 16 + Math.random() * 12, phase: Math.random() * Math.PI * 2 });
    }

    seahorses = [
      { x: 96, y: 158, phase: 0.4, color: "#fbbf24" },
      { x: 372, y: 144, phase: 2.2, color: "#fb7185" }
    ];
    turtles = [
      { x: 110, y: 76, vx: 13, phase: 0.5, scale: 1.0 },
      { x: 340, y: 128, vx: -11, phase: 2.1, scale: 0.82 }
    ];
  }

  function syncFishCount() {
    while (fishList.length < targetFishCount) fishList.push(createFish(fishList.length));
    while (fishList.length > targetFishCount) fishList.pop();
    document.getElementById("fishCountLabel").textContent = String(fishList.length);
  }

  function dropFood(px, py) {
    var count = 4 + Math.floor(Math.random() * 3);
    for (var i = 0; i < count; i++) {
      pellets.push({ x: px + (Math.random() - 0.5) * 18, y: py + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 6, vy: 10 + Math.random() * 8, life: 16 });
    }
    ripples.push({ x: px, y: py, r: 2, maxR: 30, alpha: 0.92 });
    iconPops.push({ x: px, y: py - 4, vy: 16, life: 1.4, kind: "sparkle", color: "#3ef2b2" });
  }

  displayCanvas.addEventListener("pointerdown", function (e) {
    var rect = displayCanvas.getBoundingClientRect();
    var px = Math.max(8, Math.min(W - 8, ((e.clientX - rect.left) / rect.width) * W));
    var py = Math.max(8, Math.min(H - 26, ((e.clientY - rect.top) / rect.height) * H));
    dropFood(px, py);
  });

  var hud = document.getElementById("hud");
  var selectPreset = document.getElementById("selectPreset");
  var hudThemeLabel = document.getElementById("hudThemeLabel");
  var btnDither = document.getElementById("btnDither");
  var btnSparkles = document.getElementById("btnSparkles");

  function applyPreset(key) {
    if (!PRESETS[key]) return;
    currentPresetKey = key;
    selectPreset.value = key;
    hudThemeLabel.textContent = PRESETS[key].name;
    document.title = "AQUAPIXEL — " + PRESETS[key].name;
  }

  selectPreset.value = currentPresetKey;
  selectPreset.addEventListener("change", function () { applyPreset(selectPreset.value); });
  document.getElementById("btnCloseHud").addEventListener("click", function () { hud.classList.add("hidden"); });
  document.getElementById("btnFishPlus").addEventListener("click", function () { targetFishCount = Math.min(20, targetFishCount + 1); syncFishCount(); });
  document.getElementById("btnFishMinus").addEventListener("click", function () { targetFishCount = Math.max(2, targetFishCount - 1); syncFishCount(); });
  btnDither.addEventListener("click", function () {
    ditherEnabled = !ditherEnabled;
    btnDither.textContent = ditherEnabled ? "AKTIF" : "MATI";
    btnDither.classList.toggle("active", ditherEnabled);
  });
  btnSparkles.addEventListener("click", function () {
    sparklesEnabled = !sparklesEnabled;
    btnSparkles.textContent = sparklesEnabled ? "AKTIF" : "MATI";
    btnSparkles.classList.toggle("active", sparklesEnabled);
  });

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(function(){});
    } else {
      document.exitFullscreen && document.exitFullscreen().catch(function(){});
    }
  }
  document.getElementById("btnFullscreen").addEventListener("click", toggleFullscreen);

  window.addEventListener("keydown", function (e) {
    if (e.key === "h" || e.key === "H") hud.classList.toggle("hidden");
    else if (e.key === "f" || e.key === "F") toggleFullscreen();
    else if (e.key === "ArrowRight") {
      var nextIdx = (PRESET_KEYS.indexOf(currentPresetKey) + 1) % PRESET_KEYS.length;
      applyPreset(PRESET_KEYS[nextIdx]);
    } else if (e.key === "ArrowLeft") {
      var prevIdx = (PRESET_KEYS.indexOf(currentPresetKey) - 1 + PRESET_KEYS.length) % PRESET_KEYS.length;
      applyPreset(PRESET_KEYS[prevIdx]);
    }
  });

  function drawPixelHeart(x, y, color) {
    var rx = Math.round(x), ry = Math.round(y);
    ctx.fillStyle = color;
    ctx.fillRect(rx - 2, ry - 2, 2, 2); ctx.fillRect(rx + 1, ry - 2, 2, 2);
    ctx.fillRect(rx - 3, ry - 1, 7, 2); ctx.fillRect(rx - 2, ry + 1, 5, 1);
    ctx.fillRect(rx - 1, ry + 2, 3, 1); ctx.fillRect(rx, ry + 3, 1, 1);
  }
  function drawPixelStar(x, y, color) {
    var rx = Math.round(x), ry = Math.round(y);
    ctx.fillStyle = color;
    ctx.fillRect(rx, ry - 3, 1, 7); ctx.fillRect(rx - 3, ry, 7, 1); ctx.fillRect(rx - 1, ry - 1, 3, 3);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(rx, ry, 1, 1);
  }
  function drawPixelSparkle(x, y, color) {
    var rx = Math.round(x), ry = Math.round(y);
    ctx.fillStyle = color;
    ctx.fillRect(rx, ry - 2, 1, 5); ctx.fillRect(rx - 2, ry, 5, 1);
  }
  function drawStarfish(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - 1, y - 4, 3, 8); ctx.fillRect(x - 4, y - 1, 9, 3);
    ctx.fillRect(x - 3, y + 2, 2, 2); ctx.fillRect(x + 2, y + 2, 2, 2);
    ctx.fillStyle = "#fef08a"; ctx.fillRect(x, y, 1, 1);
  }
  function drawCrab(x, t) {
    var rx = Math.round(x), ry = 247, step = Math.round(Math.sin(t * 10) * 1.5), snap = Math.sin(t * 6) > 0 ? 1 : 0;
    ctx.fillStyle = "#ef4444"; ctx.fillRect(rx - 5, ry - 3, 10, 5); ctx.fillRect(rx - 3, ry - 4, 6, 1);
    ctx.fillStyle = "#f87171"; ctx.fillRect(rx - 8, ry - 6 - snap, 3, 3); ctx.fillRect(rx + 5, ry - 6 - snap, 3, 3);
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(rx - 6, ry + 1 + step, 2, 2); ctx.fillRect(rx - 3, ry + 2 - step, 2, 2);
    ctx.fillRect(rx + 1, ry + 2 + step, 2, 2); ctx.fillRect(rx + 4, ry + 1 - step, 2, 2);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(rx - 3, ry - 6, 2, 2); ctx.fillRect(rx + 1, ry - 6, 2, 2);
    ctx.fillStyle = "#08121d"; ctx.fillRect(rx - 2, ry - 6, 1, 1); ctx.fillRect(rx + 2, ry - 6, 1, 1);
  }
  function drawTreasureChest(x, y, t) {
    var openAmt = Math.max(0, Math.sin(t * 1.1)), lidOffset = Math.round(openAmt * 6);
    ctx.fillStyle = "#78350f"; ctx.fillRect(x - 14, y - 10, 28, 13);
    ctx.fillStyle = "#b45309"; ctx.fillRect(x - 12, y - 8, 24, 9);
    ctx.fillStyle = "#fbbf24"; ctx.fillRect(x - 14, y - 10, 28, 2); ctx.fillRect(x - 14, y + 1, 28, 2); ctx.fillRect(x - 2, y - 9, 4, 5);
    ctx.fillStyle = "#92400e"; ctx.fillRect(x - 14, y - 15 - lidOffset, 28, 6);
    ctx.fillStyle = "#f59e0b"; ctx.fillRect(x - 14, y - 15 - lidOffset, 28, 2);
    if (openAmt > 0.15) {
      ctx.fillStyle = "#fde047"; ctx.fillRect(x - 10, y - 12, 20, 4);
      ctx.fillStyle = "#fef9c3"; ctx.fillRect(x - 6, y - 13, 4, 2); ctx.fillRect(x + 2, y - 13, 5, 2);
      drawPixelSparkle(x + Math.sin(t * 4) * 9, y - 18 - ((t * 18) % 16), "#fef08a");
    }
  }
  function drawPearlClam(x, y, t) {
    var open = 0.5 + 0.5 * Math.sin(t * 1.4), lift = Math.round(open * 5);
    ctx.fillStyle = "#f472b6"; ctx.fillRect(x - 10, y - 3, 20, 6);
    ctx.fillStyle = "#db2777"; ctx.fillRect(x - 8, y - 1, 16, 4);
    ctx.fillStyle = "#f9a8d4"; ctx.fillRect(x - 10, y - 7 - lift, 20, 5);
    ctx.fillStyle = "#fbcfe8"; ctx.fillRect(x - 6, y - 8 - lift, 12, 2);
    if (open > 0.25) {
      ctx.fillStyle = "#e0f2fe"; ctx.fillRect(x - 3, y - 6, 6, 5);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 2, y - 5, 2, 2);
    }
  }
  function drawSeaTurtle(tu, t) {
    ctx.save();
    ctx.translate(Math.round(tu.x), Math.round(tu.y));
    ctx.scale((tu.vx >= 0 ? 1 : -1) * tu.scale, tu.scale);
    var flap = Math.round(Math.sin(t * 4.2 + tu.phase) * 4);
    ctx.fillStyle = "#34d399"; ctx.fillRect(-13, 1 - Math.round(flap * 0.4), 5, 3);
    ctx.fillStyle = "#065f46"; ctx.fillRect(-10, -6, 18, 9); ctx.fillRect(-8, -8, 14, 3);
    ctx.fillStyle = "#10b981"; ctx.fillRect(-7, -6, 5, 4); ctx.fillRect(0, -6, 5, 4);
    ctx.fillStyle = "#a7f3d0"; ctx.fillRect(-9, 2, 16, 2);
    ctx.fillStyle = "#34d399"; ctx.fillRect(8, -4, 7, 5);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(12, -3, 2, 2);
    ctx.fillStyle = "#06131d"; ctx.fillRect(13, -3, 1, 1);
    ctx.fillStyle = "#6ee7b7"; ctx.fillRect(1, 2, 5, 4 + Math.max(0, flap)); ctx.fillRect(3, 3 + flap, 5, 3);
    ctx.restore();
  }
  function drawSeahorse(sh, t) {
    var x = Math.round(sh.x + Math.sin(t * 1.2 + sh.phase) * 5), y = Math.round(sh.y + Math.cos(t * 2 + sh.phase) * 7);
    ctx.fillStyle = sh.color;
    ctx.fillRect(x, y - 7, 4, 4); ctx.fillRect(x + 4, y - 6, 3, 2);
    ctx.fillRect(x - 1, y - 3, 5, 7); ctx.fillRect(x, y + 4, 3, 4); ctx.fillRect(x + 2, y + 6, 3, 2);
    ctx.fillStyle = "#fef3c7"; ctx.fillRect(x - 3, y - 2, 2, 4);
    ctx.fillStyle = "#08121d"; ctx.fillRect(x + 2, y - 6, 1, 1);
  }

  function drawFish(f, t, mode) {
    ctx.save();
    ctx.translate(Math.round(f.x), Math.round(f.y));
    ctx.scale(f.facing * f.size, f.size);
    var wag = Math.sin(t * 7.8 + f.phase) * 3.2, finWag = Math.cos(t * 6.2 + f.phase) * 1.6;
    var body = f.bodyColor, accent = f.accentColor, tail = f.tailColor;
    if (mode === "jellyfish") { body = "#2c3e75"; accent = "#60a5fa"; tail = "#93c5fd"; }
    else if (mode === "cyber" || mode === "vaporwave") { body = f.phase > 3 ? "#e879f9" : "#22d3ee"; accent = "#f472b6"; tail = "#f5d0fe"; }
    else if (mode === "submarine") { body = "#4ea898"; accent = "#a7f3d0"; tail = "#d1fae5"; }
    else if (mode === "shipwreck") { body = "#64748b"; accent = "#cbd5e1"; tail = "#94a3b8"; }
    else if (mode === "aurora") { body = f.phase > 3 ? "#2dd4bf" : "#93c5fd"; accent = "#e0f2fe"; tail = "#ffffff"; }

    if (f.species === "angelfish") {
      ctx.fillStyle = accent; ctx.fillRect(-5, Math.round(-11 - finWag * 0.4), 6, 6); ctx.fillRect(-5, Math.round(5 + finWag * 0.4), 6, 6);
      ctx.fillStyle = tail; ctx.fillRect(-13, Math.round(-3 + wag * 0.5), 5, 6);
      ctx.fillStyle = body; ctx.fillRect(-8, -6, 15, 12); ctx.fillRect(5, -4, 4, 8);
      ctx.fillStyle = "#0f172a"; ctx.fillRect(-4, -6, 2, 12); ctx.fillRect(1, -6, 2, 12);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(5, -2, 2, 2); ctx.fillStyle = "#08121d"; ctx.fillRect(6, -2, 1, 2);
    } else if (f.species === "betta") {
      ctx.fillStyle = tail; ctx.fillRect(-18, Math.round(-7 + wag), 9, 5); ctx.fillRect(-20, Math.round(-2 + wag * 0.7), 10, 5); ctx.fillRect(-17, Math.round(3 + wag * 0.9), 8, 5);
      ctx.fillStyle = accent; ctx.fillRect(-7, Math.round(-8 - finWag * 0.5), 10, 4); ctx.fillRect(-6, Math.round(4 + finWag * 0.5), 9, 4);
      ctx.fillStyle = body; ctx.fillRect(-8, -4, 15, 8); ctx.fillRect(6, -3, 4, 6);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(6, -2, 2, 2); ctx.fillStyle = "#08121d"; ctx.fillRect(7, -1, 1, 1);
    } else if (f.species === "lantern") {
      ctx.fillStyle = tail; ctx.fillRect(-10, Math.round(-3 + wag * 0.6), 4, 6);
      ctx.fillStyle = body; ctx.fillRect(-6, -3, 12, 6);
      ctx.fillStyle = "#3ef2b2"; ctx.fillRect(-4, -1, 8, 2);
      ctx.fillStyle = "#fde047"; ctx.fillRect(5, -6, 2, 3); ctx.fillRect(7, -7, 3, 3);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(3, -2, 2, 2); ctx.fillStyle = "#08121d"; ctx.fillRect(4, -2, 1, 1);
    } else {
      ctx.fillStyle = tail;
      ctx.fillRect(-13, Math.round(-4 + wag * 0.6), 5, 3); ctx.fillRect(-17, Math.round(-7 + wag), 6, 3);
      ctx.fillRect(-13, Math.round(1 + wag * 0.5), 5, 3); ctx.fillRect(-18, Math.round(3 + wag * 0.9), 6, 3);
      ctx.fillRect(-10, Math.round(-2 + wag * 0.3), 4, 4);
      ctx.fillStyle = accent; ctx.fillRect(-3, Math.round(-7 - finWag * 0.4), 7, 3); ctx.fillRect(-5, Math.round(-5 - finWag * 0.3), 9, 2);
      ctx.fillStyle = body; ctx.fillRect(-7, -4, 15, 8); ctx.fillRect(-5, -5, 11, 10); ctx.fillRect(6, -3, 4, 6);
      ctx.fillStyle = accent; ctx.fillRect(-3, -3, 7, 3);
      if (mode === "reef") { ctx.fillStyle = "#ffffff"; ctx.fillRect(-2, -5, 2, 10); ctx.fillRect(4, -4, 2, 8); }
      else if (mode === "koi") { ctx.fillStyle = "#ffffff"; ctx.fillRect(-5, -3, 5, 6); ctx.fillStyle = "#ef4444"; ctx.fillRect(1, -4, 5, 4); }
      ctx.fillStyle = tail; ctx.fillRect(-4, 3, 9, 2); ctx.fillRect(0, Math.round(2 + finWag * 0.6), 4, 3);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(5, -2, 3, 3); ctx.fillStyle = "#08121d"; ctx.fillRect(6, -1, 2, 2);
    }
    ctx.restore();
  }

  function drawJellyfish(j, t) {
    var pulse = Math.sin(t * 2.4 + j.phase);
    var x = Math.round(j.x + Math.sin(t * 0.6 + j.phase) * 16), y = Math.round(j.y + Math.cos(t * 0.9 + j.phase) * 12);
    ctx.save(); ctx.translate(x, y); ctx.scale(j.scale, j.scale);
    ctx.fillStyle = j.hue === "#c084fc" ? "rgba(192,132,252,0.22)" : "rgba(56,189,248,0.22)";
    ctx.fillRect(-18, -14, 36, 26);
    var w = Math.round(12 + pulse * 2);
    ctx.fillStyle = j.hue; ctx.fillRect(-w, -8, w * 2, 10); ctx.fillRect(-w + 3, -12, (w - 3) * 2, 5);
    ctx.fillStyle = "#f5d0fe"; ctx.fillRect(-w + 5, -10, (w - 5) * 2, 4);
    ctx.fillStyle = j.hue;
    for (var k = -3; k <= 3; k++) {
      for (var seg = 0; seg < 6; seg++) ctx.fillRect(k * 3 + Math.round(Math.sin(t * 3 + j.phase + seg * 0.7 + k) * 2.4), 2 + seg * 4, 2, 3);
    }
    ctx.restore();
  }

  function drawShipwreck(t) {
    ctx.fillStyle = "#2b3f44"; ctx.fillRect(140, 152, 196, 46); ctx.fillRect(122, 140, 52, 42); ctx.fillRect(306, 132, 48, 52);
    ctx.fillStyle = "#1c2b30"; for (var py = 148; py < 194; py += 7) ctx.fillRect(130, py, 212, 2);
    ctx.fillStyle = "#24363c"; ctx.fillRect(184, 58, 7, 94); ctx.fillRect(268, 42, 8, 110); ctx.fillRect(156, 86, 76, 4); ctx.fillRect(236, 72, 82, 4);
    ctx.fillStyle = "#3f8f6b"; ctx.fillRect(182, 88, 12, 8); ctx.fillRect(266, 74, 14, 10); ctx.fillRect(160, 152, 30, 6); ctx.fillRect(280, 142, 36, 8);
    var sx = ((t * 24) % 600) - 60, sy = 64 + Math.sin(t * 0.9) * 10;
    ctx.fillStyle = "#183345"; ctx.fillRect(Math.round(sx), Math.round(sy), 34, 9); ctx.fillRect(Math.round(sx + 12), Math.round(sy - 7), 8, 7);
    ctx.fillRect(Math.round(sx - 10), Math.round(sy - 3), 10, 4); ctx.fillRect(Math.round(sx - 10), Math.round(sy + 7), 10, 4);
  }

  function drawAurora(t) {
    for (var i = 0; i < W; i += 6) {
      var wave = Math.sin(i * 0.025 + t * 1.1) * 18 + Math.cos(i * 0.015 - t * 0.7) * 10;
      var h = 38 + Math.sin(i * 0.04 + t * 1.5) * 16;
      ctx.fillStyle = "rgba(62, 242, 178, 0.22)"; ctx.fillRect(i, Math.round(14 + wave * 0.4), 6, Math.round(h));
      ctx.fillStyle = "rgba(168, 85, 247, 0.16)"; ctx.fillRect(i, Math.round(8 + wave * 0.3), 6, Math.round(h * 0.55));
    }
    ctx.fillStyle = "#bae6fd"; ctx.fillRect(46, 0, 74, 24); ctx.fillRect(62, 24, 42, 14); ctx.fillRect(346, 0, 86, 20); ctx.fillRect(366, 20, 46, 12);
    ctx.fillStyle = "#e0f2fe"; ctx.fillRect(52, 0, 62, 10); ctx.fillRect(354, 0, 70, 9);
  }

  function drawSakuraMoon(t) {
    ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(378, 56, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgb(34, 24, 68)"; ctx.beginPath(); ctx.arc(390, 50, 26, 0, Math.PI * 2); ctx.fill();
    for (var l = 0; l < 5; l++) {
      var lx = 60 + l * 74 + Math.sin(t * 0.8 + l) * 10;
      var ly = ((120 - t * (7 + l * 1.2) + l * 42) % 130 + 130) % 130;
      ctx.fillStyle = "rgba(251, 146, 60, 0.25)"; ctx.fillRect(Math.round(lx) - 6, Math.round(ly) - 6, 16, 18);
      ctx.fillStyle = "#fb923c"; ctx.fillRect(Math.round(lx) - 3, Math.round(ly) - 3, 10, 12);
      ctx.fillStyle = "#fef08a"; ctx.fillRect(Math.round(lx) - 1, Math.round(ly) + 2, 6, 5);
    }
    ctx.fillStyle = "#fbcfe8";
    for (var p = 0; p < petals.length; p++) ctx.fillRect(Math.round(petals[p].x), Math.round(petals[p].y), 3, 2);
  }

  function drawAtlantis(t) {
    var pillars = [{ x: 54, h: 120 }, { x: 108, h: 86 }, { x: 374, h: 132 }, { x: 422, h: 94 }];
    for (var i = 0; i < pillars.length; i++) {
      var pl = pillars[i];
      ctx.fillStyle = "#64748b"; ctx.fillRect(pl.x, 246 - pl.h, 20, pl.h);
      ctx.fillStyle = "#94a3b8"; ctx.fillRect(pl.x + 3, 246 - pl.h, 4, pl.h); ctx.fillRect(pl.x + 11, 246 - pl.h, 3, pl.h);
      ctx.fillRect(pl.x - 4, 246 - pl.h, 28, 7); ctx.fillRect(pl.x - 4, 239, 28, 7);
    }
    var glow = 0.5 + 0.5 * Math.sin(t * 3);
    ctx.fillStyle = "rgba(56, 189, 248, " + (0.18 + glow * 0.16).toFixed(2) + ")";
    ctx.beginPath(); ctx.arc(240, 178, 36 + glow * 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0ea5e9"; ctx.beginPath(); ctx.moveTo(240, 134); ctx.lineTo(254, 184); ctx.lineTo(240, 236); ctx.lineTo(226, 184); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#a5f3fc"; ctx.fillRect(238, 152, 4, 58);
  }

  function drawVaporwave(t) {
    ctx.fillStyle = "#fb923c"; ctx.beginPath(); ctx.arc(240, 96, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f472b6"; ctx.fillRect(194, 96, 92, 44);
    ctx.fillStyle = "rgb(48, 26, 96)";
    for (var sy2 = 96; sy2 < 142; sy2 += 8) ctx.fillRect(194, sy2, 92, 3);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.5)"; ctx.lineWidth = 1;
    for (var gx = -80; gx <= 560; gx += 40) { ctx.beginPath(); ctx.moveTo(240 + (gx - 240) * 0.35, 198); ctx.lineTo(gx, 270); ctx.stroke(); }
    var shift = (t * 16) % 14;
    for (var gy = 200; gy < 270; gy += 14) { ctx.beginPath(); ctx.moveTo(0, Math.round(gy + shift)); ctx.lineTo(480, Math.round(gy + shift)); ctx.stroke(); }
  }

  function drawCoralCastle(t) {
    ctx.fillStyle = "#7e22ce"; ctx.fillRect(178, 146, 124, 100); ctx.fillRect(160, 124, 34, 122); ctx.fillRect(286, 124, 34, 122); ctx.fillRect(220, 96, 40, 150);
    var towers = [{ cx: 177, top: 100, w: 20 }, { cx: 240, top: 68, w: 24 }, { cx: 303, top: 100, w: 20 }];
    for (var i = 0; i < towers.length; i++) {
      var tw = towers[i], wave = Math.round(Math.sin(t * 5 + i) * 2);
      ctx.fillStyle = "#f472b6";
      ctx.beginPath(); ctx.moveTo(tw.cx, tw.top); ctx.lineTo(tw.cx + tw.w, tw.top + 28); ctx.lineTo(tw.cx - tw.w, tw.top + 28); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fde047"; ctx.fillRect(tw.cx, tw.top - 8, 2, 10); ctx.fillRect(tw.cx + 2, tw.top - 8 + wave, 9, 4);
    }
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(172, 146, 8, 12); ctx.fillRect(235, 118, 10, 14); ctx.fillRect(298, 146, 8, 12); ctx.fillRect(202, 174, 8, 12); ctx.fillRect(270, 174, 8, 12);
    ctx.fillStyle = "#3ef2b2"; ctx.fillRect(228, 206, 24, 40);
    ctx.fillStyle = "#a7f3d0"; ctx.fillRect(233, 212, 14, 34);
  }

  function drawNeoTokyoOverlay(t) {
    ctx.fillStyle = "rgba(12, 8, 28, 0.55)"; ctx.fillRect(0, 0, W, 22); ctx.fillRect(0, 0, 18, H); ctx.fillRect(W - 18, 0, 18, H);
    var pulse = 0.75 + Math.sin(t * 4) * 0.25;
    ctx.fillStyle = "rgba(232, 121, 249, " + pulse.toFixed(2) + ")"; ctx.fillRect(18, 20, W - 36, 2);
    ctx.fillStyle = "rgba(56, 189, 248, 0.85)"; ctx.fillRect(18, 24, W - 36, 1);
    ctx.fillStyle = "#170f30"; ctx.fillRect(390, 30, 62, 24);
    ctx.strokeStyle = "#e879f9"; ctx.lineWidth = 2; ctx.strokeRect(390, 30, 62, 24);
    ctx.fillStyle = "#3ef2b2"; ctx.fillRect(399, 38, 10, 8); ctx.fillRect(414, 38, 10, 8); ctx.fillRect(429, 38, 10, 8);
  }

  function drawCozyKoiDeck(t) {
    ctx.fillStyle = "#7c5338"; ctx.fillRect(416, 0, 64, H);
    ctx.fillStyle = "#5d3b26"; for (var y = 0; y < H; y += 18) ctx.fillRect(416, y, 64, 2);
    ctx.fillStyle = "#9b6b49"; ctx.fillRect(416, 0, 4, H);
    ctx.fillStyle = "rgba(251, 191, 36, 0.22)"; ctx.fillRect(428, 24, 36, 36);
    ctx.fillStyle = "#451a03"; ctx.fillRect(438, 30, 16, 22);
    ctx.fillStyle = "#fef08a"; ctx.fillRect(441, 34, 10, 14);
    var pads = [{ x: 54, y: 66, r: 22 }, { x: 94, y: 98, r: 16 }, { x: 76, y: 184, r: 24 }, { x: 132, y: 210, r: 15 }];
    for (var i = 0; i < pads.length; i++) {
      var pad = pads[i], bob = Math.sin(t * 1.6 + i) * 1.5;
      ctx.fillStyle = "#2f855a"; ctx.beginPath(); ctx.arc(pad.x, pad.y + bob, pad.r, 0.25, Math.PI * 2 - 0.25); ctx.lineTo(pad.x, pad.y + bob); ctx.fill();
      ctx.fillStyle = "#68d391"; ctx.fillRect(pad.x - 6, Math.round(pad.y + bob - 4), 8, 3);
    }
    ctx.fillStyle = "#f9a8d4"; ctx.fillRect(72, 178, 10, 8); ctx.fillStyle = "#fbcfe8"; ctx.fillRect(74, 176, 6, 6);
    for (var p = 0; p < petals.length; p++) ctx.fillRect(Math.round(petals[p].x), Math.round(petals[p].y), 3, 2);
  }

  function drawSubmarinePorthole(t) {
    var mx = ((t * 18) % 320) + 80, my = 96 + Math.sin(t * 1.4) * 14;
    ctx.fillStyle = "rgba(15, 58, 72, 0.85)";
    ctx.beginPath(); ctx.moveTo(mx + 16, my); ctx.lineTo(mx, my - 14); ctx.lineTo(mx - 12, my); ctx.lineTo(mx, my + 14); ctx.closePath(); ctx.fill();
    ctx.fillRect(Math.round(mx - 26), Math.round(my), 14, 2);
    ctx.strokeStyle = "rgba(62, 242, 178, 0.2)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(240, 135, ((t * 36) % 120) + 12, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#0b1721"; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(240, 135, 122, 0, Math.PI * 2, true); ctx.fill("evenodd");
    ctx.strokeStyle = "#2b4252"; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(240, 135, 122, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#48687d"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(240, 135, 117, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#5c8096";
    for (var a = 0; a < 12; a++) {
      var ang = (a / 12) * Math.PI * 2;
      ctx.fillRect(Math.round(240 + Math.cos(ang) * 123) - 2, Math.round(135 + Math.sin(ang) * 123) - 2, 4, 4);
    }
  }

  function applyBayerDither(preset) {
    var img = ctx.getImageData(0, 0, W, H);
    var data = img.data, spread = preset.ditherSpread, step = 255 / (preset.colorLevels - 1);
    for (var y = 0; y < H; y++) {
      var rowOff = (y & 3) << 2, idx = y * W * 4;
      for (var x = 0; x < W; x++) {
        var threshold = BAYER_OFFSET[rowOff + (x & 3)] * spread;
        var r = data[idx] + threshold, g = data[idx + 1] + threshold, bl = data[idx + 2] + threshold;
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
  }

  function update(dt, t) {
    for (var i = pellets.length - 1; i >= 0; i--) {
      var p = pellets[i]; p.y += p.vy * dt; p.x += (p.vx + Math.sin(t * 4 + i) * 3) * dt; p.life -= dt;
      if (p.y > 248) { p.y = 248; p.vy = 0; p.vx = 0; }
      if (p.life <= 0) pellets.splice(i, 1);
    }
    for (var r = ripples.length - 1; r >= 0; r--) {
      var rp = ripples[r]; rp.r += 34 * dt; rp.alpha -= 1.2 * dt;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) ripples.splice(r, 1);
    }
    for (var ip = iconPops.length - 1; ip >= 0; ip--) {
      var pop = iconPops[ip]; pop.y -= pop.vy * dt; pop.x += Math.sin(t * 5 + ip) * 6 * dt; pop.life -= dt;
      if (pop.life <= 0) iconPops.splice(ip, 1);
    }
    for (var b = 0; b < bubbles.length; b++) {
      var bu = bubbles[b]; bu.y -= bu.vy * dt; bu.x += Math.sin(t * 2.5 + bu.wobble) * 5 * dt;
      if (bu.y < 4) { bu.y = 246; bu.x = b < 10 ? 28 + Math.random() * 28 : b < 18 ? 210 + Math.random() * 48 : 382 + Math.random() * 72; }
    }
    for (var sp = 0; sp < sparkles.length; sp++) {
      var s = sparkles[sp]; s.y -= s.vy * dt; s.x += Math.sin(t * 1.4 + s.phase) * 4 * dt;
      if (s.y < 10) s.y = 232;
    }
    for (var pe = 0; pe < petals.length; pe++) {
      var pt = petals[pe]; pt.x += (pt.vx + Math.sin(t * 1.5 + pt.phase) * 4) * dt; pt.y += pt.vy * dt;
      if (pt.x > W) pt.x = -4; if (pt.y > H) pt.y = -4;
    }
    for (var ms = 0; ms < miniSchools.length; ms++) {
      var sf = miniSchools[ms]; sf.x += sf.vx * dt; sf.y += Math.sin(t * 3 + sf.phase) * 5 * dt;
      if (sf.x > W + 12) sf.x = -12;
    }
    for (var ti = 0; ti < turtles.length; ti++) {
      var tu = turtles[ti]; tu.x += tu.vx * dt; tu.y += Math.sin(t * 1.3 + tu.phase) * 5 * dt;
      if (tu.x > 505) tu.vx = -Math.abs(tu.vx); if (tu.x < -25) tu.vx = Math.abs(tu.vx);
    }
    crab.x += crab.dir * 16 * dt; if (crab.x > 360) crab.dir = -1; if (crab.x < 120) crab.dir = 1;

    for (var fi = 0; fi < fishList.length; fi++) {
      var f = fishList[fi], nearest = null, nearestDist = 195;
      for (var pi = 0; pi < pellets.length; pi++) {
        var pel = pellets[pi], dist = Math.hypot(pel.x - f.x, pel.y - f.y);
        if (dist < nearestDist) { nearestDist = dist; nearest = pel; }
      }
      if (nearest) {
        var fdx = nearest.x - f.x, fdy = nearest.y - f.y, len = Math.max(1, Math.hypot(fdx, fdy));
        var boost = f.speed * 2.2;
        f.vx += ((fdx / len) * boost - f.vx) * Math.min(1, dt * 4.5);
        f.vy += ((fdy / len) * boost - f.vy) * Math.min(1, dt * 4.5);
        if (len < 11) {
          var idxP = pellets.indexOf(nearest);
          if (idxP !== -1) pellets.splice(idxP, 1);
          ripples.push({ x: f.x, y: f.y, r: 2, maxR: 16, alpha: 0.78 });
          iconPops.push({ x: f.x, y: f.y - 8, vy: 18, life: 1.3, kind: fi % 2 === 0 ? "heart" : "star", color: fi % 2 === 0 ? "#fb7185" : "#fde047" });
        }
      } else {
        f.wanderAngle += Math.sin(t * 0.7 + f.phase) * 0.85 * dt;
        var desiredVx = Math.cos(f.wanderAngle) * f.speed, desiredVy = Math.sin(f.wanderAngle * 1.3 + f.phase) * (f.speed * 0.34);
        for (var oi = 0; oi < fishList.length; oi++) {
          if (oi === fi) continue;
          var other = fishList[oi], sdx = f.x - other.x, sdy = f.y - other.y, sdist = Math.hypot(sdx, sdy);
          if (sdist > 0 && sdist < 24) { desiredVx += (sdx / sdist) * 14; desiredVy += (sdy / sdist) * 10; }
        }
        if (f.x < 34) desiredVx += 24; if (f.x > 446) desiredVx -= 24;
        if (f.y < 28) desiredVy += 18; if (f.y > 214) desiredVy -= 22;
        f.vx += (desiredVx - f.vx) * Math.min(1, dt * 1.8);
        f.vy += (desiredVy - f.vy) * Math.min(1, dt * 1.8);
      }
      f.x += f.vx * dt; f.y += f.vy * dt + Math.sin(t * 2.4 + f.phase) * 4 * dt;
      if (Math.abs(f.vx) > 2) f.facing = f.vx >= 0 ? 1 : -1;
      f.x = Math.max(18, Math.min(462, f.x)); f.y = Math.max(20, Math.min(228, f.y));
    }
  }

  function render(t) {
    var preset = PRESETS[currentPresetKey], mode = preset.mode;
    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, rgb(preset.bgTop)); grad.addColorStop(0.55, rgb(preset.bgMid)); grad.addColorStop(1, rgb(preset.bgBot));
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

    for (var s = 0; s < 5; s++) {
      var ldx = 55 + s * 92 + Math.sin(t * 0.5 + s) * 14;
      ctx.fillStyle = (mode === "jellyfish" || mode === "sakura-moon") ? "rgba(129, 140, 248, 0.05)" : "rgba(255, 255, 255, 0.08)";
      ctx.beginPath(); ctx.moveTo(ldx, 0); ctx.lineTo(ldx + 26, 0); ctx.lineTo(ldx + 68, H); ctx.lineTo(ldx + 22, H); ctx.closePath(); ctx.fill();
    }

    if (mode === "shipwreck") drawShipwreck(t);
    if (mode === "aurora") drawAurora(t);
    if (mode === "sakura-moon") drawSakuraMoon(t);
    if (mode === "atlantis") drawAtlantis(t);
    if (mode === "vaporwave") drawVaporwave(t);
    if (mode === "castle") drawCoralCastle(t);

    for (var w = 0; w < seaweeds.length; w++) {
      var sw = seaweeds[w];
      for (var bl = 0; bl < sw.blades; bl++) {
        var bx = sw.x + (bl - 1) * 5, bh = sw.height - bl * 8, segs = Math.floor(bh / 5);
        ctx.fillStyle = bl % 2 === 0 ? rgb(preset.weedA) : rgb(preset.weedB);
        for (var sg = 0; sg < segs; sg++) {
          var ratio = sg / Math.max(1, segs);
          ctx.fillRect(Math.round(bx + Math.sin(t * 1.9 + sw.phase + ratio * 2.4 + bl) * (6 * ratio)), Math.round(248 - sg * 5), sw.thickness, 6);
        }
      }
    }

    if (mode === "reef" || mode === "lagoon" || mode === "castle") {
      for (var c = 0; c < corals.length; c++) {
        var co = corals[c];
        ctx.fillStyle = co.color;
        ctx.fillRect(co.x - 4, co.y - co.h, 8, co.h);
        ctx.fillRect(co.x - 14, co.y - Math.round(co.h * 0.72), 10, 6);
        ctx.fillRect(co.x - 14, co.y - Math.round(co.h * 0.95), 6, Math.round(co.h * 0.3));
        ctx.fillRect(co.x + 4, co.y - Math.round(co.h * 0.6), 10, 6);
        ctx.fillRect(co.x + 8, co.y - Math.round(co.h * 0.85), 6, Math.round(co.h * 0.3));
        ctx.fillStyle = co.accent; ctx.fillRect(co.x - 3, co.y - co.h, 6, 4);
      }
    }

    var sandGrad = ctx.createLinearGradient(0, 240, 0, H);
    sandGrad.addColorStop(0, rgb(preset.sandTop)); sandGrad.addColorStop(1, rgb(preset.sandBot));
    ctx.fillStyle = sandGrad; ctx.fillRect(0, 246, W, 24);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    for (var gx = 4; gx < W; gx += 7) ctx.fillRect(gx, 248 + Math.floor(hash(gx) * 18), 2, 2);

    for (var rk = 0; rk < rocks.length; rk++) {
      var rock = rocks[rk];
      ctx.fillStyle = rgb(preset.rockA); ctx.beginPath(); ctx.ellipse(rock.x, rock.y, rock.rx, rock.ry, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = rgb(preset.rockB); ctx.beginPath(); ctx.ellipse(rock.x - 4, rock.y - 3, rock.rx * 0.65, rock.ry * 0.55, 0, Math.PI, 0); ctx.fill();
    }

    if (mode === "goldfish" || mode === "shipwreck") drawTreasureChest(232, 248, t);
    if (mode === "reef" || mode === "lagoon" || mode === "goldfish") {
      drawPearlClam(318, 250, t);
      drawStarfish(154, 256, "#fb7185");
      drawStarfish(374, 258, "#f59e0b");
    }
    if (mode !== "koi" && mode !== "vaporwave") drawCrab(crab.x, t);

    if (sparklesEnabled) {
      for (var sp = 0; sp < sparkles.length; sp++) {
        var sk = sparkles[sp];
        if (Math.sin(t * 3.4 + sk.phase) > 0.15) {
          var scolor = (mode === "castle" || mode === "sakura-moon" || mode === "vaporwave") ? (sp % 2 === 0 ? "#fde047" : "#f9a8d4") : "#a5f3fc";
          if (sk.kind === "star") drawPixelStar(sk.x, sk.y, scolor);
          else drawPixelSparkle(sk.x, sk.y, scolor);
        }
      }
    }

    for (var bi = 0; bi < bubbles.length; bi++) {
      var bub = bubbles[bi];
      ctx.fillStyle = "rgba(220, 248, 255, 0.72)"; ctx.fillRect(Math.round(bub.x), Math.round(bub.y), bub.r * 2, bub.r * 2);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(bub.x), Math.round(bub.y), 1, 1);
    }

    if (mode === "goldfish" || mode === "reef" || mode === "atlantis" || mode === "lagoon") {
      drawSeaTurtle(turtles[0], t);
      if (mode === "lagoon") drawSeaTurtle(turtles[1], t);
    }
    if (mode === "atlantis" || mode === "submarine" || mode === "cyber" || mode === "castle") {
      for (var sh = 0; sh < seahorses.length; sh++) drawSeahorse(seahorses[sh], t);
    }
    if (mode === "jellyfish" || mode === "castle") {
      for (var ji = 0; ji < jellies.length; ji++) drawJellyfish(jellies[ji], t);
    }
    if (mode === "shipwreck" || mode === "lagoon" || mode === "aurora") {
      ctx.fillStyle = mode === "aurora" ? "#bae6fd" : "#cbd5e1";
      for (var mi = 0; mi < miniSchools.length; mi++) {
        var ms = miniSchools[mi];
        ctx.fillRect(Math.round(ms.x), Math.round(ms.y), 5, 2);
        ctx.fillRect(Math.round(ms.x - 2), Math.round(ms.y - 1), 2, 4);
      }
    }

    for (var pi = 0; pi < pellets.length; pi++) {
      var pe = pellets[pi];
      ctx.fillStyle = "#fbbf24"; ctx.fillRect(Math.round(pe.x), Math.round(pe.y), 3, 3);
      ctx.fillStyle = "#fef3c7"; ctx.fillRect(Math.round(pe.x), Math.round(pe.y), 1, 1);
    }

    for (var fi = 0; fi < fishList.length; fi++) drawFish(fishList[fi], t, mode);

    if (sparklesEnabled) {
      for (var ip = 0; ip < iconPops.length; ip++) {
        var pop = iconPops[ip];
        if (pop.kind === "heart") drawPixelHeart(pop.x, pop.y, pop.color);
        else if (pop.kind === "star") drawPixelStar(pop.x, pop.y, pop.color);
        else drawPixelSparkle(pop.x, pop.y, pop.color);
      }
    }

    for (var ri = 0; ri < ripples.length; ri++) {
      var rp = ripples[ri];
      ctx.strokeStyle = "rgba(186, 244, 255, " + Math.max(0, rp.alpha).toFixed(2) + ")";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(Math.round(rp.x), Math.round(rp.y), Math.round(rp.r), Math.round(rp.r * 0.55), 0, 0, Math.PI * 2); ctx.stroke();
    }

    if (mode === "cyber") drawNeoTokyoOverlay(t);
    if (mode === "koi") drawCozyKoiDeck(t);
    if (mode === "submarine") drawSubmarinePorthole(t);

    if (ditherEnabled) applyBayerDither(preset);
    else displayCtx.drawImage(sceneCanvas, 0, 0);
  }

  initWorld();
  var lastTime = performance.now(), elapsed = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) { lastTime = now; return; }
    var dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;
    update(dt, elapsed);
    render(elapsed);
  }
  requestAnimationFrame(loop);
})();
</script>
</body>
</html>
`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
