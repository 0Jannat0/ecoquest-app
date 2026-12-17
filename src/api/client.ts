// Обёртка над fetch.
// Тестовый режим (моки) включён по умолчанию: так работает публичная ссылка для показа.
// Настоящий сервер: в файле .env поставьте VITE_USE_MOCKS=false

export const USE_MOCKS: boolean = import.meta.env.VITE_USE_MOCKS !== "false";

const BASE_URL: string = (import.meta.env.VITE_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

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

// Ошибка от сервера. Сервер не присылает текст ошибки, только код (400, 401, 409...),
// поэтому понятный текст на нужном языке собирается из кода в api/errors.ts
export class ApiError extends Error {
  status: number; // 0 = сервер не отвечает
  path: string;
  constructor(status: number, path: string) {
    super(`HTTP ${status} ${path}`);
    this.status = status;
    this.path = path;
  }
}

// Когда токен устарел (через 60 минут), приложение возвращает на экран входа
let onUnauthorized: () => void = () => { };
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

export async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = tokenStore.get();
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token && !path.startsWith("/api/auth/")) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body !== undefined) headers["Content-Type"] = "application/json";

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (error) {
    console.error("API request failed:", error);
    throw new ApiError(0, path);
  }

  if (!res.ok) {
    // 401 на странице входа означает «неверный пароль», а не «сессия истекла»
    if (res.status === 401 && token && !path.startsWith("/api/auth/")) onUnauthorized();
    throw new ApiError(res.status, path);
  }
  const text = await res.text();
  if (!text) return undefined as T;

  const contentType = res.headers.get("content-type") ?? "";

  return (
    contentType.includes("application/json")
      ? JSON.parse(text)
      : text
  ) as T;
}

export const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

// crypto.randomUUID работает только на https и localhost. По адресу http://192.168.x.x его нет,
// поэтому запасной вариант
export function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const hex = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256));
  hex[6] = (hex[6] & 0x0f) | 0x40;
  hex[8] = (hex[8] & 0x3f) | 0x80;
  const h = hex.map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
