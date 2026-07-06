const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
const TOKEN_KEY = "snip_token";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(res.status, data?.error ?? "Something went wrong.");
  }
  return data as T;
}

// ── Types (mirror the API shapes) ──
export interface AuthUser {
  id: string;
  email: string;
}
export interface AuthResponse {
  token: string;
  user: AuthUser;
}
export interface Link {
  _id: string;
  code: string;
  url: string;
  clicks: number;
  createdAt: string;
}
export interface CreatedLink {
  code: string;
  url: string;
  clicks: number;
  shortUrl: string;
  createdAt: string;
}
export interface Analytics {
  code: string;
  url: string;
  clicks: number;
  createdAt: string;
  overTime: { date: string; count: number }[];
  referrers: { referrer: string; count: number }[];
  devices: { device: string; count: number }[];
  cache: { hits: number; misses: number; ratio: number };
}

export const api = {
  register: (email: string, password: string) =>
    request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  listLinks: () => request<Link[]>("/api/links"),

  createLink: (url: string) =>
    request<CreatedLink>("/api/links", {
      method: "POST",
      body: JSON.stringify({ url }),
    }),

  getAnalytics: (code: string) =>
    request<Analytics>(`/api/links/${code}/analytics`),
};

export { API_URL };
