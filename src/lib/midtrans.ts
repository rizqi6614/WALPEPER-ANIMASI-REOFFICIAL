import crypto from "crypto";

export interface MidtransTransactionPayload {
  orderId: string;
  amount: number;
  itemName: string;
  itemId: string;
  customerName: string;
  customerEmail: string;
}

export interface MidtransSnapResult {
  token: string;
  redirect_url: string;
  mode: "midtrans" | "sandbox_demo";
}

export function isMidtransConfigured(): boolean {
  const key = process.env.MIDTRANS_SERVER_KEY;
  return Boolean(key && !key.includes("your-server-key"));
}

export function getMidtransSnapBaseUrl(): string {
  const isProd = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true";
  return isProd
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions";
}

export async function createMidtransSnapTransaction(
  payload: MidtransTransactionPayload
): Promise<MidtransSnapResult> {
  if (!isMidtransConfigured()) {
    // Graceful local sandbox simulation when Midtrans keys aren't set yet
    return {
      token: `DEMO-SNAP-${payload.orderId}`,
      redirect_url: `/dashboard?demo_order=${encodeURIComponent(payload.orderId)}`,
      mode: "sandbox_demo",
    };
  }

  const serverKey = process.env.MIDTRANS_SERVER_KEY!;
  const authHeader = Buffer.from(`${serverKey}:`).toString("base64");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const body = {
    transaction_details: {
      order_id: payload.orderId,
      gross_amount: payload.amount,
    },
    item_details: [
      {
        id: payload.itemId,
        price: payload.amount,
        quantity: 1,
        name: payload.itemName.slice(0, 50),
      },
    ],
    customer_details: {
      first_name: payload.customerName || "Member AQUAPIXEL",
      email: payload.customerEmail || "member@aquapixel.id",
    },
    enabled_payments: ["gopay", "dana"],
    callbacks: {
      finish: `${appUrl}/dashboard?payment=success&order_id=${encodeURIComponent(
        payload.orderId
      )}`,
    },
  };

  const response = await fetch(getMidtransSnapBaseUrl(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Basic ${authHeader}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Midtrans API error (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    token: string;
    redirect_url: string;
  };

  return {
    token: data.token,
    redirect_url: data.redirect_url,
    mode: "midtrans",
  };
}

/**
 * Verifies Midtrans webhook SHA-512 signature key:
 * SHA512(order_id + status_code + gross_amount + ServerKey)
 */
export function verifyMidtransSignature(params: {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
}): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return false;

  const expected = crypto
    .createHash("sha512")
    .update(
      `${params.order_id}${params.status_code}${params.gross_amount}${serverKey}`
    )
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(params.signature_key || "", "utf8")
    );
  } catch {
    return false;
  }
}
