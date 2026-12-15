// МОК-СЕРВЕР: притворяется бэкендом, пока настоящего нет.
// Помнит пользователей в памяти (до перезагрузки страницы): у каждого свои баллы,
// выполненные задания и купоны. Когда бэкенд заработает, этот файл не нужен
// (достаточно VITE_USE_MOCKS=false).

import { questTranslations } from "../data/quests";
import { rewardTranslations } from "../data/rewards";
import { delay } from "./client";

type MockUser = { name: string; password: string; points: number; completed: number[]; coupons: { rewardId: number; code: string }[] };

// email -> пользователь. Демо-аккаунт уже есть, чтобы можно было сразу войти.
const users: Record<string, MockUser> = {
  "aisuluu@university.edu": { name: "Aisuluu", password: "123456", points: 120, completed: [1, 2], coupons: [] },
};
let current: string | null = null; // кто сейчас «вошёл»

const key = (email: string) => email.trim().toLowerCase();
function me(): MockUser {
  if (!current || !users[current]) throw new Error("Not authorized");
  return users[current];
}

export async function mockRegister(name: string, email: string, password: string) {
  await delay();
  if (users[key(email)]) throw new Error("This email is already registered");
  users[key(email)] = { name, password, points: 0, completed: [], coupons: [] };
  current = key(email);
  return { token: "mock-token", user: { name, points: 0 } };
}

export async function mockLogin(email: string, password: string) {
  await delay();
  const user = users[key(email)];
  if (!user || user.password !== password) throw new Error("Wrong email or password");
  current = key(email);
  return { token: "mock-token", user: { name: user.name, points: user.points } };
}

export async function mockMe() {
  await delay(100);
  const user = me();
  return { name: user.name, points: user.points, completedQuests: user.completed, coupons: user.coupons };
}

export function mockLogout() {
  current = null;
}

export async function mockCompleteQuest(questId: number) {
  await delay();
  const user = me();
  const quest = questTranslations.en.find((q) => q.id === questId);
  if (!quest) throw new Error("Quest not found");
  if (user.completed.includes(questId)) throw new Error("Quest already completed");
  user.completed.push(questId);
  user.points += quest.reward;
  return { points: user.points };
}

export async function mockRedeemReward(rewardId: number) {
  await delay();
  const user = me();
  const reward = rewardTranslations.en.find((r) => r.id === rewardId);
  if (!reward) throw new Error("Reward not found");
  if (user.points < reward.cost) throw new Error("Not enough points");
  user.points -= reward.cost;
  const letters = reward.partner.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "KUL";
  const code = `ECO-${letters}-${String(172 + user.coupons.length * 37).padStart(3, "0")}`;
  user.coupons.push({ rewardId, code });
  return { points: user.points, code };
}