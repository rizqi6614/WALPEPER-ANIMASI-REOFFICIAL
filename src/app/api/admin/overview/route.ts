import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getAquaMeta, isProMetaActive } from "@/lib/supabase/user-store";
import { getDemoState } from "@/lib/demo-store";
import { getThemeByIdOrSlug } from "@/lib/themes";

export interface AdminUserRow {
  id: string;
  full_name: string;
  email: string;
  is_pro: boolean;
  pro_expires_at: string | null;
  created_at: string;
  total_orders: number;
  total_spent: number;
}

export interface AdminTxRow {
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

export async function GET() {
  const allowed = await isAdminAuthenticated();
  if (!allowed) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan login sebagai Admin." },
      { status: 401 }
    );
  }

  try {
    const admin = createAdminSupabaseClient();
    const userMap = new Map<string, AdminUserRow>();
    const txMap = new Map<string, AdminTxRow>();
    let dataSource: "supabase" | "demo" = "demo";

    if (admin) {
      dataSource = "supabase";

      // 1. Load all registered accounts from Supabase Auth (works even without SQL tables)
      const { data: authList } = await admin.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      const authUsers = authList?.users || [];

      for (const u of authUsers) {
        const meta = getAquaMeta(u);
        const fullName =
          (u.user_metadata?.full_name as string) ||
          u.email?.split("@")[0] ||
          "Member AQUAPIXEL";
        const email = u.email || "-";

        userMap.set(u.id, {
          id: u.id,
          full_name: fullName,
          email,
          is_pro: isProMetaActive(meta),
          pro_expires_at: meta.pro_expires_at ?? null,
          created_at: u.created_at || new Date().toISOString(),
          total_orders: 0,
          total_spent: 0,
        });

        for (const tx of meta.transactions || []) {
          txMap.set(tx.order_id, {
            id: tx.id,
            order_id: tx.order_id,
            user_id: u.id,
            user_name: fullName,
            user_email: email,
            type: tx.type,
            theme_id: tx.theme_id,
            theme_title:
              tx.theme_title ||
              (tx.type === "subscription"
                ? "Paket Full Akses Semua Tema (PRO)"
                : getThemeByIdOrSlug(tx.theme_id || "")?.title || "Tema Satuan"),
            amount: Number(tx.amount) || 0,
            status: tx.status,
            payment_method: tx.payment_method || "dana",
            created_at: tx.created_at,
          });
        }
      }

      // 2. Merge Postgres public.profiles table if created
      const { data: dbProfiles } = await admin
        .from("profiles")
        .select("id, full_name, email, is_pro, pro_expires_at, created_at");

      for (const p of dbProfiles || []) {
        const existing = userMap.get(p.id);
        const dbProActive = Boolean(
          p.is_pro &&
            p.pro_expires_at &&
            new Date(p.pro_expires_at) > new Date()
        );
        userMap.set(p.id, {
          id: p.id,
          full_name: p.full_name || existing?.full_name || "Member AQUAPIXEL",
          email: p.email || existing?.email || "-",
          is_pro: Boolean(existing?.is_pro || dbProActive),
          pro_expires_at:
            p.pro_expires_at || existing?.pro_expires_at || null,
          created_at: existing?.created_at || p.created_at || new Date().toISOString(),
          total_orders: existing?.total_orders || 0,
          total_spent: existing?.total_spent || 0,
        });
      }

      // 3. Merge Postgres public.transactions table if created
      const { data: dbTxs } = await admin
        .from("transactions")
        .select(
          "id, user_id, order_id, type, theme_id, amount, status, payment_method, created_at"
        )
        .order("created_at", { ascending: false });

      for (const tx of dbTxs || []) {
        const owner = userMap.get(tx.user_id);
        txMap.set(tx.order_id, {
          id: tx.id,
          order_id: tx.order_id,
          user_id: tx.user_id,
          user_name: owner?.full_name || "Member AQUAPIXEL",
          user_email: owner?.email || "-",
          type: tx.type as "single" | "subscription",
          theme_id: tx.theme_id,
          theme_title:
            tx.type === "subscription"
              ? "Paket Full Akses Semua Tema (PRO)"
              : getThemeByIdOrSlug(tx.theme_id || "")?.title || "Tema Satuan",
          amount: Number(tx.amount) || 0,
          status: tx.status as "pending" | "paid" | "failed",
          payment_method: tx.payment_method || "dana",
          created_at: tx.created_at,
        });
      }
    } else {
      // Local demo mode fallback
      const demo = await getDemoState();
      if (demo.profile) {
        const proActive = Boolean(
          demo.profile.is_pro &&
            demo.profile.pro_expires_at &&
            new Date(demo.profile.pro_expires_at) > new Date()
        );
        userMap.set(demo.profile.id, {
          id: demo.profile.id,
          full_name: demo.profile.full_name,
          email: demo.profile.email,
          is_pro: proActive,
          pro_expires_at: demo.profile.pro_expires_at,
          created_at: new Date().toISOString(),
          total_orders: 0,
          total_spent: 0,
        });

        for (const tx of demo.transactions) {
          txMap.set(tx.order_id, {
            id: tx.id,
            order_id: tx.order_id,
            user_id: tx.user_id,
            user_name: demo.profile.full_name,
            user_email: demo.profile.email,
            type: tx.type,
            theme_id: tx.theme_id,
            theme_title:
              tx.theme_title ||
              (tx.type === "subscription"
                ? "Paket Full Akses Semua Tema (PRO)"
                : getThemeByIdOrSlug(tx.theme_id || "")?.title || "Tema Satuan"),
            amount: tx.amount,
            status: tx.status,
            payment_method: tx.payment_method || "dana",
            created_at: tx.created_at,
          });
        }
      }
    }

    const transactions = Array.from(txMap.values()).sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    // Aggregate per-user spend & counts + KPI totals
    let totalRevenue = 0;
    let danaRevenue = 0;
    let gopayRevenue = 0;
    let paidCount = 0;
    let pendingCount = 0;
    let pendingRevenue = 0;
    let failedCount = 0;
    let singlePaidCount = 0;
    let proPaidCount = 0;
    const itemStats = new Map<
      string,
      { title: string; count: number; revenue: number }
    >();

    for (const tx of transactions) {
      if (tx.status === "paid") {
        totalRevenue += tx.amount;
        paidCount += 1;
        if (tx.payment_method === "gopay") gopayRevenue += tx.amount;
        else danaRevenue += tx.amount;

        if (tx.type === "subscription") proPaidCount += 1;
        else singlePaidCount += 1;

        const u = userMap.get(tx.user_id);
        if (u) {
          u.total_orders += 1;
          u.total_spent += tx.amount;
        }

        const key = tx.theme_title;
        const curr = itemStats.get(key) || { title: key, count: 0, revenue: 0 };
        curr.count += 1;
        curr.revenue += tx.amount;
        itemStats.set(key, curr);
      } else if (tx.status === "pending") {
        pendingCount += 1;
        pendingRevenue += tx.amount;
      } else {
        failedCount += 1;
      }
    }

    const users = Array.from(userMap.values()).sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    const activeProUsers = users.filter((u) => u.is_pro).length;
    const topItems = Array.from(itemStats.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    return NextResponse.json({
      dataSource,
      stats: {
        totalRevenue,
        danaRevenue,
        gopayRevenue,
        paidCount,
        pendingCount,
        pendingRevenue,
        failedCount,
        singlePaidCount,
        proPaidCount,
        totalUsers: users.length,
        activeProUsers,
      },
      topItems,
      users,
      transactions,
    });
  } catch (err) {
    console.error("/api/admin/overview error:", err);
    return NextResponse.json(
      { error: "Gagal memuat data analitik admin." },
      { status: 500 }
    );
  }
}
