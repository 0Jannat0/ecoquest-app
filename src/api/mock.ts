// МОК-СЕРВЕР: притворяется бэкендом, пока настоящего нет.
// Он помнит баллы, выполненные задания и купоны (в памяти, до перезагрузки страницы)
// и каждый раз, когда регистрируется новый пользователь, начинает с чистого листа.
// Когда бэкенд заработает, этот файл не нужен (достаточно VITE_USE_MOCKS=false).

import { questTranslations } from "../data/quests";
import { rewardTranslations } from "../data/rewards";
import { delay } from "./client";

// Сколько баллов у нового пользователя в демо.
// Для настоящего приложения поменяй на 0: так решит бэкенд.
const START_POINTS = 850;

const server = { points: START_POINTS, completed: [] as number[], couponCount: 0 };

export async function mockRegister(name: string) {
  await delay();
  server.points = START_POINTS;
  server.completed = [];
  server.couponCount = 0;
  return { token: "mock-token", user: { name, points: server.points } };
}

export async function mockCompleteQuest(questId: number) {
  await delay();
  const quest = questTranslations.en.find((q) => q.id === questId);
  if (!quest) throw new Error("Quest not found");
  if (server.completed.includes(questId)) throw new Error("Quest already completed");
  server.completed.push(questId);
  server.points += quest.reward;
  return { points: server.points };
}

export async function mockRedeemReward(rewardId: number) {
  await delay();
  const reward = rewardTranslations.en.find((r) => r.id === rewardId);
  if (!reward) throw new Error("Reward not found");
  if (server.points < reward.cost) throw new Error("Not enough points");
  server.points -= reward.cost;
  const letters = reward.partner.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "KUL";
  const code = `ECO-${letters}-${String(172 + server.couponCount * 37).padStart(3, "0")}`;
  server.couponCount += 1;
  return { points: server.points, code };
}
