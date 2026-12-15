// ВСЕ запросы к бэкенду в одном месте. Экраны вызывают только эти функции
// и не знают, мок это или настоящий сервер.
//
// Когда бэкендер пришлёт свой список адресов и формат данных:
//   1. Сверь пути и поля ниже и поправь, если отличаются (описание в API.md)
//   2. В .env поставь VITE_USE_MOCKS=false и VITE_API_URL=адрес сервера

import { USE_MOCKS, request, tokenStore } from "./client";
import { mockCompleteQuest, mockRedeemReward, mockRegister } from "./mock";

export type AuthResponse = { token: string; user: { name: string; points: number } };

// Регистрация: POST /auth/register
export async function register(name: string, email: string, password: string): Promise<AuthResponse> {
  const data = USE_MOCKS
    ? await mockRegister(name)
    : await request<AuthResponse>("/auth/register", { method: "POST", body: { name, email, password } });
  tokenStore.set(data.token);
  return data;
}

// Выполнить задание: POST /quests/:id/complete  →  { points }
export async function completeQuest(questId: number): Promise<{ points: number }> {
  if (USE_MOCKS) return mockCompleteQuest(questId);
  return request<{ points: number }>(`/quests/${questId}/complete`, { method: "POST" });
}

// Обменять баллы на награду: POST /rewards/:id/redeem  →  { points, code }
export async function redeemReward(rewardId: number): Promise<{ points: number; code: string }> {
  if (USE_MOCKS) return mockRedeemReward(rewardId);
  return request<{ points: number; code: string }>(`/rewards/${rewardId}/redeem`, { method: "POST" });
}

// Выход: просто забываем токен
export function logout() {
  tokenStore.clear();
}
