// НАСТОЯЩИЙ СЕРВЕР (по документации EcoQuest_API_Documentation): все адреса начинаются с /api

import { newId, request, tokenStore } from "./client";
import type { IconName, Quest, Reward } from "../types";

export type Role = "USER" | "MODERATOR" | "PARTNER" | "ADMIN";
export type Session = { userId: number | string; name: string; role: Role; points: number };

type LoginResponse = { accessToken: string; userId: number | string; username: string; role: Role };

export async function realLogin(email: string, password: string): Promise<Session> {
  const data = await request<LoginResponse>("/api/auth/login", { method: "POST", body: { email, password } });
  tokenStore.set(data.accessToken); // дальше токен подставляется в каждый запрос сам
  const { points } = await realBalance();
  return { userId: data.userId, name: data.username, role: data.role, points };
}

// Регистрация не выдаёт токен, поэтому сразу входим
export async function realRegister(username: string, email: string, password: string, district: string): Promise<Session> {
  await request("/api/auth/register", { method: "POST", body: { username, email, password, district } });
  return realLogin(email, password);
}

export function realBalance() {
  return request<{ userId: number | string; points: number }>("/api/users/me/balance");
}

// ---- Каталог: сервер отдаёт текст на одном языке, показываем как есть ----

type ApiTask = { id: number; title: string; description: string; category?: string; points: number };
type ApiReward = { id: number; title: string; description?: string; partner: string; pointsCost: number; stock?: number };

const tones: Quest["tone"][] = ["mint", "sun", "forest", "sky", "lime"];

function iconFor(text: string): IconName {
  const s = text.toLowerCase();
  if (/plastic|bag|waste|пласт|пакет|отход/.test(s)) return "bag";
  if (/trash|clean|garbage|мусор|уборк|чист/.test(s)) return "trash";
  if (/walk|bike|transport|пеш|велос|транспорт/.test(s)) return "walk";
  if (/plant|tree|green|garden|дерев|посад|раст/.test(s)) return "plant";
  if (/water|bottle|вод|бутыл/.test(s)) return "bottle";
  return "leaf";
}

export async function realQuests(): Promise<Quest[]> {
  const list = await request<ApiTask[]>("/api/tasks");
  return list.map((task, i) => ({
    id: task.id,
    title: task.title,
    description: task.description,
    details: task.description,
    reward: task.points,
    icon: iconFor(`${task.category ?? ""} ${task.title}`),
    tone: tones[i % tones.length],
  }));
}

export async function realRewards(): Promise<Reward[]> {
  const list = await request<ApiReward[]>("/api/rewards");
  return list.map((r) => {
    const s = (r.partner ?? "").toLowerCase();
    const look: { icon: IconName; tone: Reward["tone"] } =
      s.includes("hitea") ? { icon: "cup", tone: "hitea" }
        : s.includes("distore") ? { icon: "beauty", tone: "distore" }
          : s.includes("panda") ? { icon: "gift", tone: "panda" }
            : s.includes("кулик") || s.includes("kulik") ? { icon: "cake", tone: "kulikov" }
              : { icon: "gift", tone: "hitea" };
    return { id: r.id, partner: r.partner, category: r.description ?? "", discount: r.title, cost: r.pointsCost, ...look };
  });
}

// ---- Действия пользователя ----

export function realSubmitTask(taskId: number, evidenceUrl: string) {
  return request<{ id: number; status: string }>(`/api/tasks/${taskId}/complete`, { method: "POST", body: { evidenceUrl } });
}

export type Redemption = { redemptionId: number | string; rewardTitle: string; pointsSpent: number; remainingPoints: number; qrToken: string; expiresAt: string };

// requestId защищает от двойного списания: если связь оборвалась, повтор с тем же requestId вернёт тот же купон
export function realRedeem(rewardId: number, requestId: string = newId()) {
  return request<Redemption>("/api/redemptions", { method: "POST", body: { rewardId, requestId } });
}

export type Verified = { message: string; rewardTitle: string; partner: string; usedAt: string };
export function realVerify(qrToken: string) {
  return request<Verified>("/api/redemptions/verify", { method: "POST", body: { qrToken } });
}

export function realHealth() {
  return request<unknown>("/api/health");
}
