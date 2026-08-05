// Thin fetch wrapper around the SoulfullBites Next.js API. Every endpoint here
// mirrors an exact contract read out of the live repo (app/api/**/route.js) —
// see the mobile app README for the source of each shape. Nothing here is a
// guess; if the backend response shape changes, this file needs to change too.
import { loadTokens, saveTokens, clearTokens, type StoredTokens } from './tokenStore';

const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/$/, '');
const MOBILE_APP_SECRET = process.env.EXPO_PUBLIC_MOBILE_APP_SECRET || '';

export class AuthRequiredError extends Error {
  constructor() {
    super('Session expired — please log in again.');
    this.name = 'AuthRequiredError';
  }
}

// ─── Types (mirroring the real API contracts) ───────────────────────────────

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number; // rupees
  image_slug: string;
  images_json: string; // JSON-encoded string array — caller must JSON.parse
  flavor_note: string | null;
  ingredients: string | null;
  is_active: boolean;
};

export type FaqItem = {
  id: number;
  category: string;
  question: string;
  answer: string;
  is_active: boolean;
  sort_order: number;
};

export type Review = {
  id: number;
  customer_name: string;
  rating: number;
  comment: string;
  created_at: string;
  is_verified: boolean;
};

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: 'user' | 'staff' | 'ashu';
  avatarUrl: string | null;
  isActive: boolean;
  createdAt: string;
};

export type OrderItem = { id: string; name: string; quantity: number; qty: number; price: number; lineTotal: number };

export type MyOrder = {
  id: string;
  status: string; // 'new' | 'processing' | 'shipped' | 'delivered' (see lib/db.js orders.status)
  paymentStatus: string;
  itemsText: string;
  items: OrderItem[];
  totalDisplay: string;
  totalAmount: number;
  customerName: string;
  customerEmail: string;
  createdAt: string;
  updatedAt: string;
};

export type CartLine = { id: string; qty: number };

// ─── Token state (in-memory mirror of SecureStore, set on boot / login) ────

let tokens: StoredTokens | null = null;
let refreshInFlight: Promise<boolean> | null = null;

export async function hydrateTokensFromStore() {
  tokens = await loadTokens();
  return tokens;
}

export function getCurrentTokens() {
  return tokens;
}

async function setTokens(accessToken: string, accessTokenExpiresIn: number, refreshToken: string) {
  await saveTokens(accessToken, accessTokenExpiresIn, refreshToken);
  tokens = { accessToken, accessExpiresAt: Date.now() + accessTokenExpiresIn * 1000, refreshToken };
}

async function clearAuth() {
  tokens = null;
  await clearTokens();
}

async function refreshAccessToken(): Promise<boolean> {
  if (!tokens?.refreshToken) return false;
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${API_URL}/api/user-auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: tokens!.refreshToken }),
      });
      if (!res.ok) {
        await clearAuth();
        return false;
      }
      const data = await res.json();
      await setTokens(data.accessToken, data.accessTokenExpiresIn, data.refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

// ─── Core request helper ─────────────────────────────────────────────────────

type RequestOpts = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  auth?: boolean; // attach Authorization header + auto-refresh-on-401
  mobileSecret?: boolean; // attach X-Mobile-App-Secret (checkout endpoints)
};

async function request<T>(path: string, opts: RequestOpts = {}): Promise<T> {
  const { method = 'GET', body, auth = false, mobileSecret = false } = opts;

  const doFetch = async (): Promise<Response> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (auth && tokens?.accessToken) headers.Authorization = `Bearer ${tokens.accessToken}`;
    if (mobileSecret && MOBILE_APP_SECRET) headers['X-Mobile-App-Secret'] = MOBILE_APP_SECRET;

    return fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  };

  let res = await doFetch();

  if (res.status === 401 && auth && tokens?.refreshToken) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      res = await doFetch();
    } else {
      throw new AuthRequiredError();
    }
  }

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    if (res.status === 401 && auth) throw new AuthRequiredError();
    const message = (data && (data.error || data.message)) || `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data as T;
}

// ─── Catalog / content (public, no auth) ────────────────────────────────────

export function fetchProducts() {
  return request<Product[]>('/api/products');
}

/**
 * Real product photos live in the web app's public/assets/ and are served at
 * /assets/<slug> — same normalization as main.js's safeImageSrc(). We load
 * them remotely from API_URL rather than bundling copies into the app.
 */
export function productImageUrl(slugOrUrl: string | null | undefined): string {
  const raw = (slugOrUrl || '').trim();
  if (!raw) return `${API_URL}/assets/chocolate_bar.png`;
  if (/^(https?:|blob:|data:image\/|\/api\/)/.test(raw)) {
    return raw.startsWith('/api/') ? `${API_URL}${raw}` : raw;
  }
  return `${API_URL}/assets/${encodeURIComponent(raw)}`;
}

export function firstProductImage(product: Product): string {
  try {
    const arr = JSON.parse(product.images_json);
    if (Array.isArray(arr) && arr.length > 0) return productImageUrl(arr[0]);
  } catch {
    // fall through to image_slug
  }
  return productImageUrl(product.image_slug);
}

export function fetchFaqs() {
  return request<FaqItem[]>('/api/content?section=faq');
}

export function fetchReviews() {
  return request<{ success: true; reviews: Review[] }>('/api/reviews');
}

export function submitReview(input: { orderId: string; customerName: string; rating: number; comment: string }) {
  return request<{ success: true; review: Review }>('/api/reviews', { method: 'POST', body: input });
}

// ─── Auth ────────────────────────────────────────────────────────────────────

type AuthResponse = { success: true; user: SessionUser; accessToken: string; accessTokenExpiresIn: number; refreshToken: string };

export async function login(email: string, password: string) {
  const data = await request<AuthResponse>('/api/user-auth', { method: 'POST', body: { email, password } });
  await setTokens(data.accessToken, data.accessTokenExpiresIn, data.refreshToken);
  return data.user;
}

export async function register(input: { name: string; email: string; password: string; phone?: string }) {
  const data = await request<AuthResponse>('/api/user-auth', { method: 'PUT', body: input });
  await setTokens(data.accessToken, data.accessTokenExpiresIn, data.refreshToken);
  return data.user;
}

export async function fetchSession() {
  if (!tokens?.accessToken) return null;
  const data = await request<{ user: SessionUser | null }>('/api/user-auth', { auth: true });
  return data.user;
}

export async function logout() {
  const refreshToken = tokens?.refreshToken;
  try {
    await request('/api/user-auth', { method: 'DELETE', body: refreshToken ? { refreshToken } : undefined });
  } finally {
    await clearAuth();
  }
}

// ─── My orders (auth required) ──────────────────────────────────────────────

export function fetchMyOrders() {
  return request<{ orders: MyOrder[] }>('/api/user-orders', { auth: true });
}

// ─── Checkout ────────────────────────────────────────────────────────────────

export type CreateOrderInput = {
  user_name: string;
  user_email: string;
  user_phone: string;
  user_address: string;
  user_city: string;
  user_zip: string;
  user_note?: string;
  bag_items: CartLine[];
};

export type CreateOrderResponse = {
  success: true;
  orderId: string;
  razorpayOrderId: string;
  amount: number; // paise
  keyId: string;
};

export function checkoutCreateOrder(input: CreateOrderInput) {
  return request<CreateOrderResponse>('/api/checkout/create-order', {
    method: 'POST',
    mobileSecret: true,
    body: { ...input, source: 'Expo App', security_token: '', hp_data: '' },
  });
}

export type VerifyPaymentInput = {
  order_id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export function checkoutVerifyPayment(input: VerifyPaymentInput) {
  return request<{ success: true; order: MyOrder; emailSkipped: boolean }>('/api/checkout/verify-payment', {
    method: 'POST',
    body: input,
  });
}
