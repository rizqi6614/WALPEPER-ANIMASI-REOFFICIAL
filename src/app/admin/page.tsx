"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Crown,
  Download,
  Loader2,
  Lock,
  LogOut,
  Mail,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { formatRupiah, PAYMENT_INFO } from "@/lib/themes";
import PixelGoldfishIcon from "@/components/PixelGoldfishIcon";

interface AdminStats {
  totalRevenue: number;
  danaRevenue: number;
  gopayRevenue: number;
  paidCount: number;
  pendingCount: number;
  pendingRevenue: number;
  failedCount: number;
  singlePaidCount: number;
  proPaidCount: number;
  totalUsers: number;
  activeProUsers: number;
}

interface AdminUserRow {
  id: string;
  full_name: string;
  email: string;
  is_pro: boolean;
  pro_expires_at: string | null;
  created_at: string;
  total_orders: number;
  total_spent: number;
}

interface AdminTxRow {
  id: string;
  order_id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  type: "single" | "subscription";
  theme_id: string | null;
  theme_title: string;
  amount: number;
  status: "pending" | "paid" | "failed";
  payment_method: string;
  created_at: string;
}

interface TopItem {
  title: string;
  count: number;
  revenue: number;
}

interface OverviewResponse {
  dataSource: "supabase" | "demo";
  stats: AdminStats;
  topItems: TopItem[];
  users: AdminUserRow[];
  transactions: AdminTxRow[];
}

export default function AdminDashboardPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminInfo, setAdminInfo] = useState<{
    email: string;
    name: string;
  } | null>(null);

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard data state
  const [loadingData, setLoadingData] = useState(false);
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [activeTab, setActiveTab] = useState<"transactions" | "users">(
    "transactions"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "paid" | "pending" | "failed"
  >("all");
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        setIsAdmin(false);
        setOverview(null);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as OverviewResponse;
        setOverview(data);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          setIsAdmin(true);
          setAdminInfo(data.admin);
          loadOverview();
        }
      })
      .finally(() => setCheckingAuth(false));
  }, [loadOverview]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Login admin gagal.");
        setLoggingIn(false);
        return;
      }
      setIsAdmin(true);
      setAdminInfo(data.admin);
      setEmail("");
      setPassword("");
      await loadOverview();
    } catch {
      setLoginError("Koneksi gagal. Coba lagi.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setIsAdmin(false);
    setAdminInfo(null);
    setOverview(null);
  };

  const handleUpdateStatus = async (
    tx: AdminTxRow,
    nextStatus: "paid" | "failed"
  ) => {
    setUpdatingOrder(tx.order_id);
    try {
      const res = await fetch("/api/admin/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: tx.order_id,
          user_id: tx.user_id,
          status: nextStatus,
        }),
      });
      if (res.ok) {
        await loadOverview();
      }
    } finally {
      setUpdatingOrder(null);
    }
  };

  const handleExportCsv = () => {
    if (!overview) return;
    const headers = [
      "Order ID",
      "Tanggal",
      "Nama Pembeli",
      "Email",
      "Item/Paket",
      "Tipe",
      "Metode",
      "Nominal (IDR)",
      "Status",
    ];
    const rows = overview.transactions.map((tx) => [
      tx.order_id,
      new Date(tx.created_at).toISOString(),
      `"${tx.user_name.replace(/"/g, '""')}"`,
      tx.user_email,
      `"${tx.theme_title.replace(/"/g, '""')}"`,
      tx.type,
      tx.payment_method.toUpperCase(),
      String(tx.amount),
      tx.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-aquapixel-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredTransactions = useMemo(() => {
    if (!overview) return [];
    const q = searchQuery.trim().toLowerCase();
    return overview.transactions.filter((tx) => {
      const matchStatus =
        statusFilter === "all" || tx.status === statusFilter;
      const matchSearch =
        !q ||
        tx.order_id.toLowerCase().includes(q) ||
        tx.user_name.toLowerCase().includes(q) ||
        tx.user_email.toLowerCase().includes(q) ||
        tx.theme_title.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [overview, searchQuery, statusFilter]);

  const filteredUsers = useMemo(() => {
    if (!overview) return [];
    const q = searchQuery.trim().toLowerCase();
    return overview.users.filter(
      (u) =>
        !q ||
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [overview, searchQuery]);

  if (checkingAuth) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-sm text-slate-400">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#3EF2B2]" />
        Memeriksa sesi Admin...
      </div>
    );
  }

  // Private Owner Admin Login Gate
  if (!isAdmin) {
    return (
      <div className="bg-dither-subtle flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12">
        <div className="surface-card w-full max-w-md rounded-2xl border-[#38BDF8]/35 p-7">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#3EF2B2]/40 bg-[#07131D] text-[#3EF2B2] shadow-[0_0_25px_rgba(62,242,178,0.18)]">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <span className="mt-4 inline-block rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
              AREA KHUSUS OWNER
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-white">
              Admin Dashboard AQUAPIXEL
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Masuk dengan akun khusus admin untuk melihat penghasilan, total
              pembelian, dan seluruh akun member.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Email Admin
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@aquapixel.id"
                  className="w-full rounded-xl border border-[#1E3A52] bg-[#07131D] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-[#3EF2B2]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Kata Sandi Admin
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-[#1E3A52] bg-[#07131D] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-[#3EF2B2]"
                />
              </div>
            </div>

            {loginError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="btn-mint-glow flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold disabled:opacity-60"
            >
              {loggingIn ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              Masuk Panel Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  const stats = overview?.stats || {
    totalRevenue: 0,
    danaRevenue: 0,
    gopayRevenue: 0,
    paidCount: 0,
    pendingCount: 0,
    pendingRevenue: 0,
    failedCount: 0,
    singlePaidCount: 0,
    proPaidCount: 0,
    totalUsers: 0,
    activeProUsers: 0,
  };

  const danaPercent =
    stats.totalRevenue > 0
      ? Math.round((stats.danaRevenue / stats.totalRevenue) * 100)
      : 0;
  const gopayPercent =
    stats.totalRevenue > 0 ? Math.max(0, 100 - danaPercent) : 0;

  return (
    <div className="bg-dither-subtle min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Admin Header Bar */}
        <div className="surface-card flex flex-col justify-between gap-4 rounded-2xl border-[#3EF2B2]/35 p-6 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#3EF2B2]/40 bg-[#07131D]">
              <PixelGoldfishIcon className="h-8 w-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-white sm:text-2xl">
                  Dashboard Khusus Admin
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#3EF2B2]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#3EF2B2]">
                  <ShieldCheck className="h-3 w-3" />
                  OWNER
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                {adminInfo?.name} ({adminInfo?.email}) · Rekening{" "}
                <span className="font-mono text-slate-200">
                  {PAYMENT_INFO.number}
                </span>{" "}
                · WA Konfirmasi{" "}
                <span className="font-mono text-slate-200">
                  {PAYMENT_INFO.whatsappDisplay}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadOverview}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3A52] bg-[#07131D] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#38BDF8] hover:text-white"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#3EF2B2]/50 bg-[#3EF2B2]/12 px-3.5 py-2 text-xs font-bold text-[#3EF2B2] transition hover:bg-[#3EF2B2] hover:text-[#05161A]"
            >
              <Download className="h-3.5 w-3.5" />
              Export Laporan CSV
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar Admin
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* KPI 1: Total Penghasilan */}
          <div className="pro-card-border rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Total Penghasilan
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3EF2B2]/15 text-[#3EF2B2]">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-[#3EF2B2] sm:text-3xl">
              {stats.totalRevenue === 0
                ? "Rp 0"
                : formatRupiah(stats.totalRevenue)}
            </p>
            <p className="mt-1.5 text-[11px] text-slate-400">
              DANA:{" "}
              <strong className="text-sky-300">
                {stats.danaRevenue === 0 ? "Rp 0" : formatRupiah(stats.danaRevenue)}
              </strong>{" "}
              · GoPay:{" "}
              <strong className="text-[#3EF2B2]">
                {stats.gopayRevenue === 0
                  ? "Rp 0"
                  : formatRupiah(stats.gopayRevenue)}
              </strong>
            </p>
          </div>

          {/* KPI 2: Total Pembelian Berhasil */}
          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total Pembelian
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#38BDF8]/15 text-[#38BDF8]">
                <ShoppingBag className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
              {stats.paidCount}{" "}
              <span className="text-sm font-medium text-slate-400">
                berhasil
              </span>
            </p>
            <p className="mt-1.5 text-[11px] text-slate-400">
              Satuan Rp10rb:{" "}
              <strong className="text-white">{stats.singlePaidCount}</strong> ·
              Full PRO Rp30rb:{" "}
              <strong className="text-amber-300">{stats.proPaidCount}</strong>
            </p>
          </div>

          {/* KPI 3: Total Akun Member */}
          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total Akun Member
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
              {stats.totalUsers}{" "}
              <span className="text-sm font-medium text-slate-400">akun</span>
            </p>
            <p className="mt-1.5 text-[11px] text-slate-400">
              PRO Aktif:{" "}
              <strong className="text-indigo-300">{stats.activeProUsers}</strong>{" "}
              · Gratis:{" "}
              <strong className="text-slate-200">
                {Math.max(0, stats.totalUsers - stats.activeProUsers)}
              </strong>
            </p>
          </div>

          {/* KPI 4: Menunggu Verifikasi */}
          <div className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Pesanan Pending
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                <Clock className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-amber-300 sm:text-3xl">
              {stats.pendingCount}{" "}
              <span className="text-sm font-medium text-slate-400">order</span>
            </p>
            <p className="mt-1.5 text-[11px] text-slate-400">
              Potensi:{" "}
              <strong className="text-white">
                {stats.pendingRevenue === 0
                  ? "Rp 0"
                  : formatRupiah(stats.pendingRevenue)}
              </strong>{" "}
              · Ditolak: {stats.failedCount}
            </p>
          </div>
        </div>

        {/* Analytics Breakdown Row */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* DANA vs GoPay Breakdown */}
          <div className="surface-card rounded-2xl p-5">
            <h2 className="text-sm font-extrabold text-white">
              Rincian Metode Pembayaran (DANA vs GoPay)
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#38BDF8]">
                    <Wallet className="h-3.5 w-3.5" />
                    DANA ({danaPercent}%)
                  </span>
                  <span className="font-mono font-bold text-white">
                    {stats.danaRevenue === 0
                      ? "Rp 0"
                      : formatRupiah(stats.danaRevenue)}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#07131D]">
                  <div
                    className="h-full rounded-full bg-[#118EEA] transition-all"
                    style={{ width: `${danaPercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#3EF2B2]">
                    <Smartphone className="h-3.5 w-3.5" />
                    GoPay ({gopayPercent}%)
                  </span>
                  <span className="font-mono font-bold text-white">
                    {stats.gopayRevenue === 0
                      ? "Rp 0"
                      : formatRupiah(stats.gopayRevenue)}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#07131D]">
                  <div
                    className="h-full rounded-full bg-[#3EF2B2] transition-all"
                    style={{ width: `${gopayPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Top Selling Themes / Packages */}
          <div className="surface-card rounded-2xl p-5">
            <h2 className="text-sm font-extrabold text-white">
              Tema &amp; Paket Terlaris
            </h2>
            {!overview || overview.topItems.length === 0 ? (
              <p className="mt-6 text-center text-xs text-slate-400">
                Belum ada penjualan tercatat. Data akan muncul otomatis setiap
                ada transaksi berhasil.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {overview.topItems.map((item) => {
                  const pct = Math.max(
                    8,
                    Math.round(
                      (item.revenue / Math.max(1, stats.totalRevenue)) * 100
                    )
                  );
                  return (
                    <div key={item.title}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="truncate font-semibold text-slate-200">
                          {item.title}{" "}
                          <span className="text-slate-400">
                            ({item.count}x)
                          </span>
                        </span>
                        <span className="font-mono font-bold text-[#3EF2B2]">
                          {formatRupiah(item.revenue)}
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#07131D]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#3EF2B2]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Tabbed Management Section */}
        <div className="mt-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="inline-flex rounded-xl border border-[#1E3A52] bg-[#0E2030] p-1">
              <button
                type="button"
                onClick={() => setActiveTab("transactions")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                  activeTab === "transactions"
                    ? "bg-[#3EF2B2] text-[#05161A]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <ReceiptText className="h-4 w-4" />
                Semua Pembelian ({overview?.transactions.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("users")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                  activeTab === "users"
                    ? "bg-[#3EF2B2] text-[#05161A]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Users className="h-4 w-4" />
                Semua Akun Member ({overview?.users.length || 0})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, email, order ID..."
                  className="rounded-xl border border-[#1E3A52] bg-[#0E2030] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-400 outline-none focus:border-[#38BDF8]"
                />
              </div>

              {activeTab === "transactions" && (
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(
                      e.target.value as "all" | "paid" | "pending" | "failed"
                    )
                  }
                  className="rounded-xl border border-[#1E3A52] bg-[#0E2030] px-3 py-2 text-xs font-semibold text-slate-200 outline-none focus:border-[#38BDF8]"
                >
                  <option value="all">Semua Status</option>
                  <option value="paid">Berhasil</option>
                  <option value="pending">Menunggu</option>
                  <option value="failed">Ditolak</option>
                </select>
              )}
            </div>
          </div>

          {/* Table Container */}
          <div className="surface-card mt-4 overflow-hidden rounded-2xl">
            {activeTab === "transactions" ? (
              filteredTransactions.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-400">
                  Belum ada data transaksi yang cocok.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#1E3A52] bg-[#07131D]/85 text-[11px] uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-4 py-3.5">Order ID &amp; Tanggal</th>
                        <th className="px-4 py-3.5">Pembeli</th>
                        <th className="px-4 py-3.5">Item / Paket</th>
                        <th className="px-4 py-3.5">Metode</th>
                        <th className="px-4 py-3.5">Nominal</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5 text-right">Aksi Admin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E3A52]/60 text-slate-200">
                      {filteredTransactions.map((tx) => (
                        <tr key={tx.order_id} className="hover:bg-[#07131D]/45">
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <p className="font-mono text-[11px] font-bold text-slate-200">
                              {tx.order_id}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              {new Intl.DateTimeFormat("id-ID", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }).format(new Date(tx.created_at))}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-white">
                              {tx.user_name}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {tx.user_email}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 font-medium text-slate-200">
                            {tx.theme_title}
                          </td>
                          <td className="px-4 py-3.5 font-bold uppercase text-[#38BDF8]">
                            {tx.payment_method === "gopay" ? "GoPay" : "DANA"}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-mono font-bold text-[#3EF2B2]">
                            {formatRupiah(tx.amount)}
                          </td>
                          <td className="px-4 py-3.5">
                            {tx.status === "paid" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                                <CheckCircle2 className="h-3 w-3" />
                                Berhasil
                              </span>
                            ) : tx.status === "pending" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                                <Clock className="h-3 w-3" />
                                Menunggu
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-300">
                                <XCircle className="h-3 w-3" />
                                Ditolak
                              </span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {tx.status !== "paid" && (
                                <button
                                  type="button"
                                  disabled={updatingOrder === tx.order_id}
                                  onClick={() => handleUpdateStatus(tx, "paid")}
                                  className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 transition hover:bg-emerald-500 hover:text-[#05161A] disabled:opacity-50"
                                >
                                  Setujui
                                </button>
                              )}
                              {tx.status !== "failed" && (
                                <button
                                  type="button"
                                  disabled={updatingOrder === tx.order_id}
                                  onClick={() =>
                                    handleUpdateStatus(tx, "failed")
                                  }
                                  className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-300 transition hover:bg-rose-500 hover:text-white disabled:opacity-50"
                                >
                                  Tolak
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : filteredUsers.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-400">
                Belum ada akun member terdaftar.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#1E3A52] bg-[#07131D]/85 text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3.5">Nama Member</th>
                      <th className="px-4 py-3.5">Email</th>
                      <th className="px-4 py-3.5">Status Akun</th>
                      <th className="px-4 py-3.5">Jumlah Pembelian</th>
                      <th className="px-4 py-3.5">Total Belanja</th>
                      <th className="px-4 py-3.5">Tanggal Daftar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E3A52]/60 text-slate-200">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-[#07131D]/45">
                        <td className="px-4 py-3.5 font-bold text-white">
                          {u.full_name}
                        </td>
                        <td className="px-4 py-3.5 text-slate-300">{u.email}</td>
                        <td className="px-4 py-3.5">
                          {u.is_pro ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#6366F1] px-2.5 py-0.5 text-[11px] font-bold text-white">
                              <Crown className="h-3 w-3 text-amber-300" />
                              PRO Aktif
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full border border-[#1E3A52] bg-[#07131D] px-2.5 py-0.5 text-[11px] text-slate-400">
                              Member Gratis
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-white">
                          {u.total_orders} transaksi
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono font-bold text-[#3EF2B2]">
                          {u.total_spent === 0
                            ? "Rp 0"
                            : formatRupiah(u.total_spent)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-400">
                          {new Intl.DateTimeFormat("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }).format(new Date(u.created_at))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
