/**
 * API client for the Bunk24 NestJS backend
 * All fetch calls go through this module
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    credentials: 'include',
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.message || err.error || `API error ${res.status}`);
  }
  return res.json();
}

// ─── Artists ─────────────────────────────────────────────────────────────────
export const artistsApi = {
  list: () => apiFetch<any>('/artists'),
  get: (slug: string) => apiFetch<any>(`/artists/${slug}`),
  create: (data: any) => apiFetch<any>('/artists/admin', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<any>(`/artists/admin/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/artists/admin/${id}`, { method: 'DELETE' }),
};

// ─── Collections ─────────────────────────────────────────────────────────────
export const collectionsApi = {
  list: () => apiFetch<any>('/collections'),
  get: (slug: string) => apiFetch<any>(`/collections/${slug}`),
  create: (data: any) => apiFetch<any>('/collections/admin', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<any>(`/collections/admin/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/collections/admin/${id}`, { method: 'DELETE' }),
};

// ─── Artworks ─────────────────────────────────────────────────────────────────
export type ArtworkFilter = {
  type?: string;
  artistSlug?: string;
  collectionSlug?: string;
  status?: string;
  page?: number;
  limit?: number;
};

export const artworksApi = {
  list: (filter: ArtworkFilter = {}) => {
    const params = new URLSearchParams();
    Object.entries(filter).forEach(([k, v]) => v !== undefined && params.set(k, String(v)));
    return apiFetch<any>(`/artworks?${params.toString()}`);
  },
  get: (slug: string) => apiFetch<any>(`/artworks/${slug}`),
  listAdmin: (filter: ArtworkFilter = {}) => {
    const params = new URLSearchParams();
    Object.entries(filter).forEach(([k, v]) => v !== undefined && params.set(k, String(v)));
    return apiFetch<any>(`/artworks/admin/all?${params.toString()}`);
  },
  create: (data: any) => apiFetch<any>('/artworks/admin', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<any>(`/artworks/admin/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  toggleVisibility: (id: string, isVisible: boolean) =>
    apiFetch<any>(`/artworks/admin/${id}/visibility`, { method: 'PATCH', body: JSON.stringify({ isVisible }) }),
  remove: (id: string) => apiFetch<any>(`/artworks/admin/${id}`, { method: 'DELETE' }),
};

// ─── Checkout ─────────────────────────────────────────────────────────────────
export const checkoutApi = {
  validateCart: (items: any[]) =>
    apiFetch<any>('/checkout/validate-cart', { method: 'POST', body: JSON.stringify({ items }) }),
  createOrder: (data: any) =>
    apiFetch<any>('/checkout/orders', { method: 'POST', body: JSON.stringify(data) }),
};

// ─── Orders ───────────────────────────────────────────────────────────────────
export const ordersApi = {
  getByNumber: (orderNumber: string) => apiFetch<any>(`/orders/confirmation/${orderNumber}`),
  listAdmin: (page = 1, limit = 50) => apiFetch<any>(`/orders/admin?page=${page}&limit=${limit}`),
  updateStatus: (id: string, status: string) =>
    apiFetch<any>(`/orders/admin/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

// ─── Inquiries ─────────────────────────────────────────────────────────────────
export const inquiriesApi = {
  create: (data: any) => apiFetch<any>('/inquiries', { method: 'POST', body: JSON.stringify(data) }),
  listAdmin: (page = 1, limit = 50) => apiFetch<any>(`/inquiries/admin?page=${page}&limit=${limit}`),
  updateStatus: (id: string, status: string) =>
    apiFetch<any>(`/inquiries/admin/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

// ─── Signals ─────────────────────────────────────────────────────────────────
export const signalsApi = {
  create: (data: { artworkId: string; type: string }) =>
    apiFetch<any>('/signals', { method: 'POST', body: JSON.stringify(data) }),
  getAggregated: (artworkId?: string) =>
    apiFetch<any>(`/signals${artworkId ? `?artworkId=${artworkId}` : ''}`),
  listAdmin: (page = 1, limit = 50) => apiFetch<any>(`/signals/admin?page=${page}&limit=${limit}`),
  updateStatus: (id: string, status: string) =>
    apiFetch<any>(`/signals/admin/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<any>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => apiFetch<any>('/auth/logout', { method: 'POST' }),
  me: () => apiFetch<any>('/auth/me'),
};

// ─── Printify ─────────────────────────────────────────────────────────────────
export const printifyApi = {
  sync: () => apiFetch<any>('/printify/admin/sync', { method: 'POST' }),
  status: () => apiFetch<any>('/printify/admin/status'),
};

// ─── Utils ────────────────────────────────────────────────────────────────────
export function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

export function formatPriceDollars(dollars: number | string): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(dollars));
}
