import { USE_MOCKS, tokenStore } from "./client";
import { mockCompleteQuest, mockConfirmEvent, mockLogin, mockLogout, mockMe, mockRedeemReward, mockRegister } from "./mock";
import { realBalance, realLogin, realQuests, realRedeem, realRegister, realRewards, realSubmitTask, realVerify, type Role, type Session } from "./real";
import type { Quest, Reward } from "../types";

export { USE_MOCKS } from "./client";
export type { Role } from "./real";

export type AuthResponse = { userId: string; role: Role; user: { name: string; points: number } };

function fromSession(s: Session): AuthResponse {
  return { userId: String(s.userId), role: s.role, user: { name: s.name, points: s.points } };
}

// Регистрация (district нужен только настоящему серверу)
export async function register(name: string, email: string, password: string, district: string): Promise<AuthResponse> {
  if (USE_MOCKS) {
    const data = await mockRegister(name, email, password);
    tokenStore.set(data.token);
    return { userId: email.trim().toLowerCase(), role: "USER", user: data.user };
  }
  return fromSession(await realRegister(name, email, password, district));
}

// Вход
export async function login(email: string, password: string): Promise<AuthResponse> {
  if (USE_MOCKS) {
    const data = await mockLogin(email, password);
    tokenStore.set(data.token);
    return { userId: email.trim().toLowerCase(), role: "USER", user: data.user };
  }
  return fromSession(await realLogin(email, password));
}

// Данные тестового аккаунта (в настоящем режиме их хранит само приложение, см. EcoQuestApp)
export async function getMe() {
  return mockMe();
}

// Баланс с сервера
export async function getBalance(): Promise<number> {
  return (await realBalance()).points;
}

// Каталог: в тестовом режиме берётся из src/data, у сервера - /api/tasks и /api/rewards
export async function getQuests(): Promise<Quest[] | null> {
  return USE_MOCKS ? null : realQuests();
}
export async function getRewards(): Promise<Reward[] | null> {
  return USE_MOCKS ? null : realRewards();
}

// Выполнить задание. Настоящий сервер: отправляем ссылку-доказательство, баллы придут после проверки модератором
export async function completeQuest(questId: number, evidenceUrl: string): Promise<{ points?: number; pending: boolean }> {
  if (USE_MOCKS) return { ...(await mockCompleteQuest(questId)), pending: false };
  await realSubmitTask(questId, evidenceUrl);
  return { pending: true };
}

// Обменять баллы на награду. code = то, что зашито в QR
export async function redeemReward(rewardId: number): Promise<{ points: number; code: string; expiresAt?: number; used?: boolean }> {
  if (USE_MOCKS) return mockRedeemReward(rewardId);
  const r = await realRedeem(rewardId);
  return { points: r.remainingPoints, code: r.qrToken, expiresAt: Date.parse(r.expiresAt) };
}

// Проверка QR на кассе (только PARTNER и ADMIN)
export const verifyCoupon = realVerify;

// Подтвердить участие в мероприятии (на сервере такого нет, поэтому в настоящем режиме это делает приложение)
export async function confirmEvent(_eventId: number, bonus: number): Promise<{ points: number }> {
  return USE_MOCKS ? mockConfirmEvent(bonus) : { points: 0 };
}

// Выход: забываем токен
export function logout() {
  if (USE_MOCKS) mockLogout();
  tokenStore.clear();
}
