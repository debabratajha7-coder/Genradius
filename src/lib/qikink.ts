/**
 * Server-side Qikink Custom API v1 client (HTTPS only).
 *
 * Security invariants:
 * - Credentials (QIKINK_CLIENT_ID, QIKINK_CLIENT_SECRET) are read exclusively
 *   from server environment variables via computed access so bundlers never
 *   inline them into client or build artifacts.
 * - All API calls use hardcoded HTTPS origins (never HTTP, never user-supplied).
 * - All order inputs are strictly validated and sanitized before forwarding.
 * - Credentials, access tokens, and raw auth responses are never logged or
 *   included in thrown error messages.
 */

const SANDBOX_ORIGIN = "https://sandbox.qikink.com";
const LIVE_ORIGIN = "https://api.qikink.com";

/** Computed access so bundlers don't inline secret values at build time. */
function env(key: string): string {
  return (process.env[key] || "").trim();
}

export function isQikinkConfigured(): boolean {
  return Boolean(env("QIKINK_CLIENT_ID") && env("QIKINK_CLIENT_SECRET"));
}

function getBaseUrl(): string {
  const mode = env("QIKINK_ENV").toLowerCase();
  return mode === "production" || mode === "live"
    ? LIVE_ORIGIN
    : SANDBOX_ORIGIN;
}

/** Strip control chars and bound length so external payloads stay clean. */
function cleanText(value: string, maxLen: number): string {
  return String(value || "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/** Redact any accidental credential/token reflection in upstream error text. */
function sanitizeErrorMessage(raw: unknown, fallback: string): string {
  const text = typeof raw === "string" ? raw : "";
  const id = env("QIKINK_CLIENT_ID");
  const secret = env("QIKINK_CLIENT_SECRET");
  let safe = cleanText(text, 200);
  if (id) safe = safe.split(id).join("[redacted]");
  if (secret) safe = safe.split(secret).join("[redacted]");
  if (cached?.token) safe = safe.split(cached.token).join("[redacted]");
  return safe || fallback;
}

let cached: { token: string; expiresAt: number; origin: string } | null = null;

/** Exchange ClientId + client_secret for a short-lived Qikink JWT (1 hr TTL). */
async function getAccessToken(forceRefresh = false): Promise<string> {
  const origin = getBaseUrl();
  if (
    !forceRefresh &&
    cached &&
    cached.origin === origin &&
    Date.now() < cached.expiresAt
  ) {
    return cached.token;
  }

  const clientId = env("QIKINK_CLIENT_ID");
  const clientSecret = env("QIKINK_CLIENT_SECRET");
  if (!clientId || !clientSecret) {
    throw new Error("Qikink credentials are not configured");
  }

  const body = new URLSearchParams();
  body.set("ClientId", clientId);
  body.set("client_secret", clientSecret);

  const res = await fetch(`${origin}/api/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as {
    Accesstoken?: string;
    expires_in?: number | string;
    message?: string;
    error?: string;
  };

  if (!res.ok || !data.Accesstoken) {
    throw new Error(
      sanitizeErrorMessage(
        data.error || data.message,
        `Qikink authentication failed (${res.status})`,
      ),
    );
  }

  const ttlSec = Math.max(60, Number(data.expires_in) || 3600);
  // Renew 5 minutes early to avoid edge-of-expiry 401s.
  const safeTtlMs = Math.max(60_000, (ttlSec - 300) * 1000);
  cached = {
    token: String(data.Accesstoken),
    expiresAt: Date.now() + safeTtlMs,
    origin,
  };
  return cached.token;
}

export type QikinkOrderItemInput = {
  sku: string;
  qty: number;
  price: number;
};

export type QikinkOrderInput = {
  orderNumber: string;
  name: string;
  phone: string;
  email: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  pincode: string;
  items: QikinkOrderItemInput[];
  totalOrderValue: number;
  paymentMethod: "Prepaid" | "COD";
};

function sanitizeOrderPayload(opts: QikinkOrderInput) {
  // Qikink order_number: strictly alphanumeric, max 15 characters.
  const orderNumber = String(opts.orderNumber || "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(-15);
  if (!orderNumber) {
    throw new Error("Invalid order number for Qikink");
  }

  const fullName = cleanText(opts.name, 45);
  const [firstRaw, ...rest] = fullName.split(" ").filter(Boolean);
  const firstName = (firstRaw || "Customer").slice(0, 20);
  const lastName = (rest.join(" ") || ".").slice(0, 20);

  const phone = String(opts.phone || "").replace(/\D/g, "").slice(-10);
  if (!/^\d{10}$/.test(phone)) {
    throw new Error("Valid 10-digit phone number required for Qikink");
  }

  const email = cleanText(opts.email, 60).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Valid email required for Qikink");
  }

  const address1 = cleanText(opts.address1, 80);
  const address2 = cleanText(opts.address2 || "", 80);
  const city = cleanText(opts.city, 40);
  const province = cleanText(opts.state, 40);
  const zip = String(opts.pincode || "").replace(/\D/g, "");

  if (address1.length < 3) {
    throw new Error("Valid shipping address required for Qikink");
  }
  if (city.length < 2 || province.length < 2) {
    throw new Error("Valid city and state required for Qikink");
  }
  if (!/^\d{6}$/.test(zip)) {
    throw new Error("Valid 6-digit pincode required for Qikink");
  }

  if (!Array.isArray(opts.items) || opts.items.length === 0) {
    throw new Error("At least one line item required for Qikink");
  }

  const lineItems = opts.items.map((item) => {
    const sku = cleanText(item.sku, 64).replace(/[^a-zA-Z0-9._-]/g, "");
    const qty = Math.floor(Number(item.qty));
    const price = Number(item.price);
    if (!sku) throw new Error("Missing Qikink SKU on order item");
    if (!Number.isFinite(qty) || qty < 1 || qty > 99) {
      throw new Error(`Invalid quantity for SKU ${sku}`);
    }
    if (!Number.isFinite(price) || price <= 0) {
      throw new Error(`Invalid price for SKU ${sku}`);
    }
    return {
      search_from_my_products: 1,
      sku,
      quantity: String(qty),
      price: String(Math.round(price)),
    };
  });

  const total = Number(opts.totalOrderValue);
  if (!Number.isFinite(total) || total <= 0) {
    throw new Error("Invalid order total for Qikink");
  }

  const gateway = opts.paymentMethod === "COD" ? "COD" : "Prepaid";

  return {
    order_number: orderNumber,
    qikink_shipping: "1",
    gateway,
    total_order_value: String(Math.round(total)),
    line_items: lineItems,
    shipping_address: {
      first_name: firstName,
      last_name: lastName,
      address1,
      address2,
      phone,
      email,
      city,
      zip,
      province,
      country_code: "IN",
    },
  };
}

/**
 * Forward a confirmed store order to Qikink for print-on-demand fulfillment.
 * Retries once with a fresh token if Qikink returns 401.
 */
export async function createQikinkOrder(
  opts: QikinkOrderInput,
): Promise<{ orderId: string; orderNumber: string }> {
  const payload = sanitizeOrderPayload(opts);
  const origin = getBaseUrl();
  const clientId = env("QIKINK_CLIENT_ID");

  const send = async (forceRefresh: boolean) => {
    const accessToken = await getAccessToken(forceRefresh);
    return fetch(`${origin}/api/order/create`, {
      method: "POST",
      headers: {
        ClientId: clientId,
        Accesstoken: accessToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  };

  let res = await send(false);
  if (res.status === 401) {
    cached = null;
    res = await send(true);
  }

  const data = (await res.json().catch(() => ({}))) as {
    order_id?: string | number;
    status_code?: string | number;
    message?: string;
    error?: string;
  };

  const statusCode = Number(data.status_code || res.status);
  if (!res.ok || statusCode >= 400 || data.error || !data.order_id) {
    throw new Error(
      sanitizeErrorMessage(
        data.error || data.message,
        `Qikink order creation failed (${statusCode || res.status})`,
      ),
    );
  }

  return {
    orderId: String(data.order_id),
    orderNumber: payload.order_number,
  };
}

/**
 * Send a single Sandbox test order (search_from_my_products: 0) against
 * sandbox.qikink.com so Qikink can verify Sandbox integration before
 * approving Live API credentials.
 */
export async function runQikinkSandboxTest(designImageUrl?: string): Promise<{
  ok: boolean;
  status: number;
  orderNumber: string;
  orderId?: string;
  message?: string;
}> {
  const clientId = env("QIKINK_CLIENT_ID");
  const clientSecret = env("QIKINK_CLIENT_SECRET");
  if (!clientId || !clientSecret) {
    throw new Error("Qikink credentials are not configured");
  }

  const tokenBody = new URLSearchParams();
  tokenBody.set("ClientId", clientId);
  tokenBody.set("client_secret", clientSecret);

  const tokRes = await fetch(`${SANDBOX_ORIGIN}/api/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: tokenBody.toString(),
    cache: "no-store",
  });
  const tokData = (await tokRes.json().catch(() => ({}))) as {
    Accesstoken?: string;
    message?: string;
    error?: string;
  };
  if (!tokRes.ok || !tokData.Accesstoken) {
    throw new Error(
      sanitizeErrorMessage(
        tokData.error || tokData.message,
        `Qikink sandbox auth failed (${tokRes.status})`,
      ),
    );
  }

  const orderNumber = `GRTST${Date.now().toString().slice(-8)}`;
  const imgUrl =
    designImageUrl && /^https:\/\//.test(designImageUrl)
      ? designImageUrl
      : "https://www.genradius.in/images/hero-doom.jpg";

  const payload = {
    order_number: orderNumber,
    qikink_shipping: "1",
    gateway: "Prepaid",
    total_order_value: "899",
    line_items: [
      {
        search_from_my_products: 0,
        quantity: "1",
        price: "899",
        sku: "UOSsMRnHs-Bk-M",
        print_type_id: 1,
        designs: [
          {
            design_code: "DOOMTEST1",
            width_inches: "12",
            height_inches: "12",
            placement_sku: "fr",
            design_link: imgUrl,
            mockup_link: imgUrl,
          },
        ],
      },
    ],
    shipping_address: {
      first_name: "Genradius",
      last_name: "Test",
      address1: "123 Test Street",
      address2: "",
      phone: "9876543210",
      email: "test@genradius.in",
      city: "Mumbai",
      zip: "400001",
      province: "Maharashtra",
      country_code: "IN",
    },
  };

  const ordRes = await fetch(`${SANDBOX_ORIGIN}/api/order/create`, {
    method: "POST",
    headers: {
      ClientId: clientId,
      Accesstoken: String(tokData.Accesstoken),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = (await ordRes.json().catch(() => ({}))) as {
    order_id?: string | number;
    status_code?: string | number;
    message?: string;
    error?: string;
  };
  const statusCode = Number(data.status_code || ordRes.status);
  const ok = ordRes.ok && statusCode < 400 && !data.error && Boolean(data.order_id);

  return {
    ok,
    status: statusCode || ordRes.status,
    orderNumber,
    orderId: data.order_id ? String(data.order_id) : undefined,
    message: sanitizeErrorMessage(data.error || data.message, ok ? "Sandbox order created" : "Sandbox order failed"),
  };
}
