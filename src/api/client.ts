// Обёртка над fetch

const BASE_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export const USE_MOCKS: boolean = import.meta.env.VITE_USE_MOCKS !== "false";

export const tokenStore = {
  get(): string | null {
    try { return localStorage.getItem("token"); } catch { return null; }
  },
  set(token: string) {
    try { localStorage.setItem("token", token); } catch { /* не страшно */ }
  },
  clear() {
    try { localStorage.removeItem("token"); } catch { /* не страшно */ }
  },
};

export async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = tokenStore.get();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(`${BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    let message = "Request failed";
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch { /* ответ не JSON */ }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));
