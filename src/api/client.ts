// Обёртка над fetch: все запросы к настоящему бэкенду идут через неё.
// Она сама подставляет токен (пропуск пользователя) и превращает ошибки сервера
// в понятный текст.

const BASE_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

// true = работаем на мок-сервере (фейковые данные), false = ходим на настоящий бэкенд.
// Переключается в файле .env: VITE_USE_MOCKS=false
export const USE_MOCKS: boolean = import.meta.env.VITE_USE_MOCKS !== "false";

// Токен храним в localStorage (память браузера). Обёрнуто в try/catch,
// потому что в приватном режиме браузер может его запретить.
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
    // Достаём текст ошибки, который прислал бэкенд ({ "message": "..." })
    let message = "Request failed";
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch { /* ответ не JSON */ }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

// Небольшая задержка для мок-сервера, чтобы вёл себя как настоящая сеть
export const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));
