import { cookies } from "next/headers";

export interface DemoProfile {
  id: string;
  full_name: string;
  email: string;
  is_pro: boolean;
  pro_expires_at: string | null;
}

export interface DemoTransaction {
  id: string;
  user_id: string;
  order_id: string;
  type: "single" | "subscription";
  theme_id: string | null;
  theme_title?: string;
  amount: number;
  status: "pending" | "paid" | "failed";
  payment_method?: string;
  created_at: string;
}

export interface DemoState {
  profile: DemoProfile | null;
  transactions: DemoTransaction[];
}

const COOKIE_NAME = "aquapixel_demo_state";

export async function getDemoState(): Promise<DemoState> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) {
    return { profile: null, transactions: [] };
  }
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as DemoState;
    return {
      profile: parsed.profile ?? null,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
    };
  } catch {
    return { profile: null, transactions: [] };
  }
}

export async function setDemoState(state: DemoState): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, encodeURIComponent(JSON.stringify(state)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearDemoState(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
