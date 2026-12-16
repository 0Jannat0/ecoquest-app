import { USE_MOCKS, request, tokenStore } from "./client";
import { mockCompleteQuest, mockConfirmEvent, mockLogin, mockLogout, mockMe, mockRedeemReward, mockRegister } from "./mock";
export type AuthResponse = { token: string; user: { name: string; points: number } };

// Регистрация: POST /auth/register
export async function register(name: string, email: string, password: string): Promise<AuthResponse> {
  const data = USE_MOCKS
    ? await mockRegister(name, email, password)
    : await request<AuthResponse>("/auth/register", { method: "POST", body: { name, email, password } });
  tokenStore.set(data.token);
  return data;
}

// Вход: POST /auth/login
export async function login(email: string, password: string): Promise<AuthResponse> {
  const data = USE_MOCKS
    ? await mockLogin(email, password)
    : await request<AuthResponse>("/auth/login", { method: "POST", body: { email, password } });
  tokenStore.set(data.token);
  return data;
}

// Профиль после входа: GET /me  -  баллы, выполненные задания и купоны пользователя
export type MeResponse = { name: string; points: number; completedQuests: number[]; coupons: { rewardId: number; code: string }[] };
export async function getMe(): Promise<MeResponse> {
  if (USE_MOCKS) return mockMe();
  return request<MeResponse>("/me");
}

// Выполнить задание: POST /quests/:id/complete  - { points }
export async function completeQuest(questId: number): Promise<{ points: number }> {
  if (USE_MOCKS) return mockCompleteQuest(questId);
  return request<{ points: number }>(`/quests/${questId}/complete`, { method: "POST" });
}

// Обменять баллы на награду: POST /rewards/:id/redeem  -  { points, code }
export async function redeemReward(rewardId: number): Promise<{ points: number; code: string }> {
  if (USE_MOCKS) return mockRedeemReward(rewardId);
  return request<{ points: number; code: string }>(`/rewards/${rewardId}/redeem`, { method: "POST" });
}

// Подтвердить участие: POST /events/:id/confirm  -  { points }
export async function confirmEvent(eventId: number, bonus: number): Promise<{ points: number }> {
  if (USE_MOCKS) return mockConfirmEvent(bonus);
  return request<{ points: number }>(`/events/${eventId}/confirm`, { method: "POST" });
}

// Выход: забываем токен
export function logout() {
  if (USE_MOCKS) mockLogout();
  tokenStore.clear();
}
