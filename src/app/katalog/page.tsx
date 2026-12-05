"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Download,
  Eye,
  Search,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import {
  CATEGORIES,
  formatRupiah,
  PRO_PRICE,
  SEEDED_THEMES,
  type ThemeCategory,
  type ThemeItem,
} from "@/lib/themes";
import AquariumCanvas from "@/components/AquariumCanvas";
import ThemePreviewModal from "@/components/ThemePreviewModal";
import { useAuth } from "@/components/AuthProvider";

const ITEMS_PER_PAGE = 6;

export default function KatalogPage() {
  const { isProActive, ownedThemeIds, openCheckout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | ThemeCategory
  >("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const [previewTheme, setPreviewTheme] = useState<ThemeItem | null>(null);

  const filteredThemes = useMemo(() => {
    return SEEDED_THEMES.filter((theme) => {
      const matchesCategory =
        selectedCategory === "Semua" || theme.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        theme.title.toLowerCase().includes(q) ||
        theme.category.toLowerCase().includes(q) ||
        theme.description.toLowerCase().includes(q) ||
        theme.highlights.some((h) => h.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredThemes.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const pagedThemes = filteredThemes.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const canDownloadTheme = (theme: ThemeItem) => {
    return theme.is_free || isProActive || ownedThemeIds.includes(theme.id);
  };

  const handleDownload = (theme: ThemeItem) => {
    window.location.href = `/api/download/${theme.id}`;
  };

  const handleBuy = (theme: ThemeItem) => {
    openCheckout({
      type: "single",
      themeId: theme.id,
      title: theme.title,
      amount: theme.price,
    });
  };

  return (
    <div className="bg-dither-subtle min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Katalog Tema Akuarium &amp; Wallpaper Digital
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
              Koleksi {SEEDED_THEMES.length} tema pixel art interaktif lengkap
              dengan ikan warna-warni, penyu, kuda laut, ubur-ubur, hingga ikon
              bintang &amp; hati yang hidup di desktop kamu!
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#3EF2B2]/35 bg-[#0E2030] px-4 py-1.5 text-xs font-bold text-[#3EF2B2] md:self-end">
            <Sparkles className="h-3.5 w-3.5" />
            Satuan Rp 10rb · Full Semua Rp 30rb
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-6">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari tema wallpaper (mis. Aurora, Atlantis, Penyu, Koi, Sakura)..."
              aria-label="Cari tema wallpaper"
              className="w-full rounded-xl border border-[#1E3A52] bg-[#0E2030]/90 py-3 pl-11 pr-4 text-sm text-white placeholder-slate-400 outline-none transition focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/25"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category);
                  setCurrentPage(1);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-white text-[#07131D] shadow-sm"
                    : "border border-[#1E3A52] bg-[#0E2030]/80 text-slate-300 hover:border-[#38BDF8]/60 hover:text-white"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Responsive 2-to-3 Column Grid */}
        {pagedThemes.length === 0 ? (
          <div className="surface-card mt-10 rounded-2xl p-10 text-center">
            <p className="text-base font-bold text-white">
              Tema tidak ditemukan
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Coba kata kunci lain atau pilih kategori &quot;Semua&quot;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("Semua");
              }}
              className="mt-4 rounded-xl border border-[#38BDF8]/60 px-4 py-2 text-xs font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/10"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pagedThemes.map((theme) => {
              const unlocked = canDownloadTheme(theme);

              return (
                <article
                  key={theme.id}
                  className="surface-card group flex flex-col overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_38px_rgba(0,0,0,0.5)]"
                >
                  {/* Animated Pixel Preview Thumbnail */}
                  <div
                    onClick={() => setPreviewTheme(theme)}
                    className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-[#1E3A52] bg-[#050E16]"
                  >
                    <AquariumCanvas
                      preset={theme.slug}
                      width={240}
                      height={150}
                      interactive={false}
                      dither
                      fishCount={8}
                      className="transition duration-500 group-hover:scale-[1.03]"
                    />

                    {theme.is_free && (
                      <span className="absolute bottom-3 left-3 rounded-full bg-emerald-500 px-3 py-0.5 text-[11px] font-extrabold tracking-wide text-[#05161A] shadow-md">
                        GRATIS
                      </span>
                    )}

                    {theme.badge_type === "PRO" && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#6366F1]/95 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white shadow-md">
                        <Crown className="h-3 w-3" />
                        PRO
                      </span>
                    )}

                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/25 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#07131D]/85 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
                        <Eye className="h-3.5 w-3.5 text-[#3EF2B2]" />
                        Lihat Live Preview
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-base font-bold text-white">
                          {theme.title}
                        </h2>
                        {theme.is_free ? (
                          <span className="text-xs font-extrabold text-emerald-400">
                            GRATIS
                          </span>
                        ) : (
                          <span className="text-sm font-extrabold text-[#38BDF8]">
                            {formatRupiah(theme.price)}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                        <span>{theme.category}</span>
                        <span>·</span>
                        <span>~{theme.file_size_kb} KB (.html)</span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-300">
                        {theme.description}
                      </p>

                      {/* Highlight Feature Tags */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {theme.highlights.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-[#1E3A52] bg-[#07131D]/75 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                          >
                            ✦ {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Dual Action Buttons */}
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPreviewTheme(theme)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#1E3A52] bg-[#07131D]/75 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#38BDF8] hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Pratinjau
                      </button>

                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => handleDownload(theme)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#3EF2B2]/70 bg-[#3EF2B2]/12 px-3 py-2 text-xs font-bold text-[#3EF2B2] transition hover:bg-[#3EF2B2] hover:text-[#05161A]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Unduh HTML
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleBuy(theme)}
                          className="btn-mint-glow inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-extrabold"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          Beli Rp 10rb
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Real Pagination Controls */}
        <div className="mt-10 flex items-center justify-center gap-2 text-xs font-semibold">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-[#1E3A52] bg-[#0E2030] px-2.5 py-1.5 text-slate-400 transition hover:text-white disabled:opacity-40"
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
            (page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`h-8 w-8 rounded-lg transition ${
                  safePage === page
                    ? "border-b-2 border-[#3EF2B2] bg-[#0E2030] text-white"
                    : "text-slate-400 hover:bg-[#0E2030]/60 hover:text-white"
                }`}
              >
                {page}
              </button>
            )
          )}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-[#1E3A52] bg-[#0E2030] px-3 py-1.5 text-slate-300 transition hover:border-[#38BDF8] hover:text-white disabled:opacity-40"
          >
            Berikutnya
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Bottom Upsell Banner */}
        <div className="mt-10 rounded-2xl border border-[#38BDF8]/35 bg-gradient-to-r from-[#0E2030] via-[#10293E] to-[#0E2030] px-6 py-5 text-center shadow-lg">
          <p className="text-sm font-medium text-slate-200 sm:text-base">
            <Sparkles className="mr-1.5 inline h-4 w-4 text-[#3EF2B2]" />
            Akses Full Semua {SEEDED_THEMES.length} Tema Tanpa Batas hanya{" "}
            <strong className="text-white">Rp 30.000</strong> via DANA / GoPay!{" "}
            <button
              type="button"
              onClick={() =>
                openCheckout({
                  type: "subscription",
                  title: "Paket Full Akses Semua Tema (PRO)",
                  amount: PRO_PRICE,
                })
              }
              className="ml-1 font-extrabold text-[#38BDF8] underline decoration-[#3EF2B2] underline-offset-4 transition hover:text-[#3EF2B2]"
            >
              [Ambil Paket Full Sekarang]
            </button>
          </p>
        </div>
      </div>

      <ThemePreviewModal
        theme={previewTheme}
        canDownload={previewTheme ? canDownloadTheme(previewTheme) : false}
        onClose={() => setPreviewTheme(null)}
        onBuy={handleBuy}
        onDownload={handleDownload}
      />
    </div>
  );
}
