export type ThemeCategory =
  | "Akuarium"
  | "Cyber & Sci-Fi"
  | "Alam & Kolam"
  | "Malam & Misteri"
  | "Fantasi";

export type ScenePreset =
  | "classic-goldfish"
  | "midnight-ocean"
  | "golden-reef"
  | "neo-tokyo-aquarium"
  | "cozy-koi-pond"
  | "submarine-view"
  | "sunken-ship"
  | "aurora-arctic"
  | "sakura-moon-bay"
  | "atlantis-ruins"
  | "vaporwave-tank"
  | "emerald-turtle-lagoon"
  | "starlight-coral-castle";

export interface ThemeItem {
  id: string;
  title: string;
  slug: ScenePreset;
  category: ThemeCategory;
  description: string;
  price: number;
  is_pro_only: boolean;
  is_free: boolean;
  badge_type: "PRO" | "GRATIS" | "SINGLE";
  thumbnail_url: string;
  storage_file_path: string;
  resolution: string;
  file_size_kb: number;
  accent_color: string;
  highlights: string[];
}

export const PAYMENT_INFO = {
  number: "085795699233",
  formattedNumber: "0857-9569-9233",
  accountName: "Rizqi Maulana Abdul Aziz",
  whatsappDisplay: "085861166900",
  whatsappNumber: "6285861166900",
  methods: ["DANA", "GoPay"] as const,
};

export const PRO_PRICE = 30000;
export const SINGLE_PRICE = 10000;

export const CATEGORIES: Array<"Semua" | ThemeCategory> = [
  "Semua",
  "Akuarium",
  "Cyber & Sci-Fi",
  "Alam & Kolam",
  "Malam & Misteri",
  "Fantasi",
];

export const SEEDED_THEMES: ThemeItem[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    title: "Midnight Ocean",
    slug: "midnight-ocean",
    category: "Malam & Misteri",
    description:
      "Laut dalam bioluminesensi dengan ubur-ubur neon bercahaya, ikan lentera, plankton bintang, dan kepiting dasar laut.",
    price: SINGLE_PRICE,
    is_pro_only: true,
    is_free: false,
    badge_type: "PRO",
    thumbnail_url: "/thumbnails/midnight-ocean.png",
    storage_file_path: "wallpapers/midnight-ocean-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 32,
    accent_color: "#818CF8",
    highlights: ["Ubur-ubur Neon", "Plankton Bintang", "Ikan Lentera"],
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    title: "Golden Reef",
    slug: "golden-reef",
    category: "Akuarium",
    description:
      "Terumbu karang tropis cerah penuh ikan badut, ikan bidadari belang, penyu kecil, kerang mutiara, dan bintang laut.",
    price: SINGLE_PRICE,
    is_pro_only: false,
    is_free: false,
    badge_type: "SINGLE",
    thumbnail_url: "/thumbnails/golden-reef.png",
    storage_file_path: "wallpapers/golden-reef-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 32,
    accent_color: "#38BDF8",
    highlights: ["Penyu & Ikan Badut", "Kerang Mutiara", "Bintang Laut"],
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    title: "Neo Tokyo Aquarium",
    slug: "neo-tokyo-aquarium",
    category: "Cyber & Sci-Fi",
    description:
      "Akuarium futuristik cyberpunk Tokyo dengan lampu neon ungu-cyan, hologram ikan, kuda laut siber, dan kilau digital.",
    price: SINGLE_PRICE,
    is_pro_only: true,
    is_free: false,
    badge_type: "PRO",
    thumbnail_url: "/thumbnails/neo-tokyo-aquarium.png",
    storage_file_path: "wallpapers/neo-tokyo-aquarium-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 33,
    accent_color: "#C084FC",
    highlights: ["Neon Cyberpunk", "Ikan Siber", "Hologram Retro"],
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    title: "Cozy Koi Pond",
    slug: "cozy-koi-pond",
    category: "Alam & Kolam",
    description:
      "Kolam koi Jepang yang damai dengan ikan koi kohaku, kelopak sakura berguguran, teratai mekar, dan lentera kayu hangat.",
    price: SINGLE_PRICE,
    is_pro_only: false,
    is_free: false,
    badge_type: "SINGLE",
    thumbnail_url: "/thumbnails/cozy-koi-pond.png",
    storage_file_path: "wallpapers/cozy-koi-pond-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 32,
    accent_color: "#FB923C",
    highlights: ["Koi Kohaku", "Kelopak Sakura", "Teratai & Dek Kayu"],
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    title: "Submarine View",
    slug: "submarine-view",
    category: "Fantasi",
    description:
      "Pemandangan bawah laut dari jendela kapal selam vintage dengan sapuan sonar, ikan pari manta, kuda laut, dan hutan kelp.",
    price: SINGLE_PRICE,
    is_pro_only: true,
    is_free: false,
    badge_type: "PRO",
    thumbnail_url: "/thumbnails/submarine-view.png",
    storage_file_path: "wallpapers/submarine-view-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 32,
    accent_color: "#3EF2B2",
    highlights: ["Jendela Kapal Selam", "Sonar Radar", "Pari Manta"],
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    title: "Sunken Ship",
    slug: "sunken-ship",
    category: "Malam & Misteri",
    description:
      "Bangkai kapal bajak laut kuno dengan peti harta karun berkilau, kawanan ikan perak, hiu siluet, dan kepiting kecil.",
    price: 0,
    is_pro_only: false,
    is_free: true,
    badge_type: "GRATIS",
    thumbnail_url: "/thumbnails/sunken-ship.png",
    storage_file_path: "wallpapers/sunken-ship-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 32,
    accent_color: "#34D399",
    highlights: ["Peti Harta Karun", "Hiu Siluet", "Gratis Selamanya"],
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    title: "Aurora Arctic Sea",
    slug: "aurora-arctic",
    category: "Alam & Kolam",
    description:
      "Perairan kutub magis dengan pita cahaya Aurora Borealis menari di permukaan, gunung es kristal, dan ikan es berkilauan.",
    price: SINGLE_PRICE,
    is_pro_only: true,
    is_free: false,
    badge_type: "PRO",
    thumbnail_url: "/thumbnails/aurora-arctic.png",
    storage_file_path: "wallpapers/aurora-arctic-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 33,
    accent_color: "#2DD4BF",
    highlights: ["Aurora Borealis", "Gunung Es Kristal", "Salju Bintang"],
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    title: "Sakura Moon Bay",
    slug: "sakura-moon-bay",
    category: "Malam & Misteri",
    description:
      "Teluk malam purnama dengan bulan sabit besar, lentera langit melayang, kelopak sakura, dan ikan mas bercahaya lembut.",
    price: SINGLE_PRICE,
    is_pro_only: false,
    is_free: false,
    badge_type: "SINGLE",
    thumbnail_url: "/thumbnails/sakura-moon-bay.png",
    storage_file_path: "wallpapers/sakura-moon-bay-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 32,
    accent_color: "#F472B6",
    highlights: ["Bulan Sabit", "Lentera Langit", "Sakura Malam"],
  },
  {
    id: "11111111-1111-4111-8111-111111111109",
    title: "Atlantis Ruins",
    slug: "atlantis-ruins",
    category: "Fantasi",
    description:
      "Reruntuhan kota kuno Atlantis dengan pilar marmer, obelisk kristal bercahaya cyan, kuda laut emas, dan penyu penjaga.",
    price: SINGLE_PRICE,
    is_pro_only: true,
    is_free: false,
    badge_type: "PRO",
    thumbnail_url: "/thumbnails/atlantis-ruins.png",
    storage_file_path: "wallpapers/atlantis-ruins-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 33,
    accent_color: "#22D3EE",
    highlights: ["Pilar Atlantis", "Kristal Bercahaya", "Kuda Laut Emas"],
  },
  {
    id: "11111111-1111-4111-8111-111111111110",
    title: "Retro Vaporwave Tank",
    slug: "vaporwave-tank",
    category: "Cyber & Sci-Fi",
    description:
      "Estetika retro 80-an dengan matahari synthwave, grid neon magenta, ikan bidadari neon, dan gelembung bintang pixel.",
    price: SINGLE_PRICE,
    is_pro_only: false,
    is_free: false,
    badge_type: "SINGLE",
    thumbnail_url: "/thumbnails/vaporwave-tank.png",
    storage_file_path: "wallpapers/vaporwave-tank-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 32,
    accent_color: "#E879F9",
    highlights: ["Matahari 80-an", "Grid Synthwave", "Ikan Neon"],
  },
  {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Emerald Turtle Lagoon",
    slug: "emerald-turtle-lagoon",
    category: "Akuarium",
    description:
      "Laguna zamrud jernih tempat penyu laut berenang santai bersama kawanan ikan tropis, kerang mutiara, dan rumput laut hijau.",
    price: SINGLE_PRICE,
    is_pro_only: false,
    is_free: false,
    badge_type: "SINGLE",
    thumbnail_url: "/thumbnails/emerald-turtle-lagoon.png",
    storage_file_path: "wallpapers/emerald-turtle-lagoon-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 32,
    accent_color: "#10B981",
    highlights: ["Penyu Laut Aktif", "Kerang Mutiara", "Air Zamrud"],
  },
  {
    id: "11111111-1111-4111-8111-111111111112",
    title: "Starlight Coral Castle",
    slug: "starlight-coral-castle",
    category: "Fantasi",
    description:
      "Istana karang negeri dongeng dengan jendela emas menyala, ikan cupang pelangi, ubur-ubur mini, dan hujan debu bintang.",
    price: SINGLE_PRICE,
    is_pro_only: true,
    is_free: false,
    badge_type: "PRO",
    thumbnail_url: "/thumbnails/starlight-coral-castle.png",
    storage_file_path: "wallpapers/starlight-coral-castle-aquapixel.html",
    resolution: "480x270 Pixel Crisp (4K Ready)",
    file_size_kb: 33,
    accent_color: "#FBBF24",
    highlights: ["Istana Karang", "Ikan Pelangi", "Ikon Hati & Bintang"],
  },
];

export function formatRupiah(amount: number): string {
  if (amount <= 0) return "GRATIS";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace("IDR", "Rp")
    .replace(/\u00a0/g, " ");
}

export function getThemeByIdOrSlug(idOrSlug: string): ThemeItem | undefined {
  return SEEDED_THEMES.find((t) => t.id === idOrSlug || t.slug === idOrSlug);
}
