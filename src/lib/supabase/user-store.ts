import type { SupabaseClient, User } from "@supabase/supabase-js";

export interface StoredTransaction {
  id: string;
  order_id: string;
  type: "single" | "subscription";
  theme_id: string | null;
  theme_title?: string;
  amount: number;
  status: "pending" | "paid" | "failed";
  payment_method?: string | null;
  created_at: string;
}

export interface AquaMeta {
  is_pro?: boolean;
  pro_expires_at?: string | null;
  transactions?: StoredTransaction[];
}

export function getAquaMeta(user: User | null | undefined): AquaMeta {
  const raw = user?.app_metadata?.aquapixel;
  if (!raw || typeof raw !== "object") {
    return { is_pro: false, pro_expires_at: null, transactions: [] };
  }
  const meta = raw as AquaMeta;
  return {
    is_pro: Boolean(meta.is_pro),
    pro_expires_at: meta.pro_expires_at ?? null,
    transactions: Array.isArray(meta.transactions) ? meta.transactions : [],
  };
}

export async function saveAquaMeta(
  admin: SupabaseClient,
  user: User,
  nextMeta: AquaMeta
): Promise<boolean> {
  const existingAppMeta =
    user.app_metadata && typeof user.app_metadata === "object"
      ? user.app_metadata
      : {};

  // Keep latest 50 transactions to stay well within metadata size limits
  const trimmed: AquaMeta = {
    is_pro: Boolean(nextMeta.is_pro),
    pro_expires_at: nextMeta.pro_expires_at ?? null,
    transactions: (nextMeta.transactions || []).slice(0, 50),
  };

  const { error } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: {
      ...existingAppMeta,
      aquapixel: trimmed,
    },
  });

  if (error) {
    console.error("saveAquaMeta error:", error);
    return false;
  }
  return true;
}

export function isProMetaActive(meta: AquaMeta): boolean {
  return Boolean(
    meta.is_pro &&
      meta.pro_expires_at &&
      new Date(meta.pro_expires_at) > new Date()
  );
}
