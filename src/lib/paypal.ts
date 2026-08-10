const PAYPAL_API_BASE =
  process.env.PAYPAL_ENV === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;

  const clientId = process.env.PAYPAL_CLIENT_ID!;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET!;

  const response = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`PayPal auth failed: ${response.status} ${await response.text()}`);
  }

  const data = (await response.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: data.access_token, expiresAt: Date.now() + (data.expires_in - 60) * 1000 };
  return cachedToken.value;
}

async function paypalFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  const response = await fetch(`${PAYPAL_API_BASE}${path}`, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(`PayPal API error (${path}): ${response.status} ${JSON.stringify(data)}`);
  }
  return data as T;
}

export interface PaypalOrder {
  id: string;
  status: string;
  links: { rel: string; href: string; method: string }[];
  purchase_units?: { custom_id?: string; payments?: { captures?: { id: string; status: string }[] } }[];
}

export interface CheckoutMetadata {
  bookingId: string;
  paymentType: "DEPOSIT" | "FINAL";
  clientId: string;
}

export function encodeCheckoutMetadata(metadata: CheckoutMetadata): string {
  return JSON.stringify(metadata);
}

export function decodeCheckoutMetadata(customId?: string | null): CheckoutMetadata | null {
  if (!customId) return null;
  try {
    return JSON.parse(customId) as CheckoutMetadata;
  } catch {
    return null;
  }
}

export async function createOrder(params: {
  amount: number;
  currency: string;
  description: string;
  customId: string;
  returnUrl: string;
  cancelUrl: string;
}): Promise<PaypalOrder> {
  return paypalFetch<PaypalOrder>("/v2/checkout/orders", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: { currency_code: params.currency, value: params.amount.toFixed(2) },
          description: params.description,
          custom_id: params.customId,
        },
      ],
      application_context: {
        return_url: params.returnUrl,
        cancel_url: params.cancelUrl,
        user_action: "PAY_NOW",
      },
    }),
  });
}

export async function getOrder(orderId: string): Promise<PaypalOrder> {
  return paypalFetch<PaypalOrder>(`/v2/checkout/orders/${orderId}`);
}

export async function captureOrder(orderId: string): Promise<PaypalOrder> {
  return paypalFetch<PaypalOrder>(`/v2/checkout/orders/${orderId}/capture`, {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: "{}",
  });
}

export async function refundCapture(captureId: string): Promise<void> {
  await paypalFetch(`/v2/payments/captures/${captureId}/refund`, { method: "POST", body: "{}" });
}

export async function verifyWebhookSignature(params: {
  authAlgo: string;
  certUrl: string;
  transmissionId: string;
  transmissionSig: string;
  transmissionTime: string;
  webhookEvent: unknown;
}): Promise<boolean> {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID!;
  const result = await paypalFetch<{ verification_status: string }>("/v1/notifications/verify-webhook-signature", {
    method: "POST",
    body: JSON.stringify({
      auth_algo: params.authAlgo,
      cert_url: params.certUrl,
      transmission_id: params.transmissionId,
      transmission_sig: params.transmissionSig,
      transmission_time: params.transmissionTime,
      webhook_id: webhookId,
      webhook_event: params.webhookEvent,
    }),
  });
  return result.verification_status === "SUCCESS";
}
