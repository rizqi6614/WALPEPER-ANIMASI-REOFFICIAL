"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { createClient } from "@/lib/supabase/client";

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  avatar_url?: string | null;
  is_pro: boolean;
  pro_expires_at: string | null;
}

export interface UserTransaction {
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

export interface CheckoutTarget {
  type: "single" | "subscription";
  themeId?: string;
  title: string;
  amount: number;
}

interface AuthContextValue {
  loading: boolean;
  authenticated: boolean;
  mode: "supabase" | "demo";
  profile: UserProfile | null;
  isProActive: boolean;
  ownedThemeIds: string[];
  transactions: UserTransaction[];
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
  openCheckout: (target: CheckoutTarget) => void;
  checkoutTarget: CheckoutTarget | null;
  closeCheckout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [mode, setMode] = useState<"supabase" | "demo">("demo");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isProActive, setIsProActive] = useState(false);
  const [ownedThemeIds, setOwnedThemeIds] = useState<string[]>([]);
  const [transactions, setTransactions] = useState<UserTransaction[]>([]);
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(
    null
  );

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setMode(data.mode || "demo");
      setProfile(data.profile || null);
      setIsProActive(Boolean(data.isProActive));
      setOwnedThemeIds(Array.isArray(data.ownedThemeIds) ? data.ownedThemeIds : []);
      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
    } catch (err) {
      console.error("refreshUser failed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const signOut = useCallback(async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      });
    }
    await refreshUser();
  }, [refreshUser]);

  const openCheckout = useCallback((target: CheckoutTarget) => {
    setCheckoutTarget(target);
  }, []);

  const closeCheckout = useCallback(() => {
    setCheckoutTarget(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        loading,
        authenticated,
        mode,
        profile,
        isProActive,
        ownedThemeIds,
        transactions,
        refreshUser,
        signOut,
        openCheckout,
        checkoutTarget,
        closeCheckout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
