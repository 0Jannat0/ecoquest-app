// Достижения: что нужно сделать и сколько уже сделано.
// Используется в Профиле (список) и в EcoQuestApp (уведомление, когда достижение получено).

import type { IconName, Quest } from "./types";

export type Badge = { id: string; icon: IconName; name: string; how: string; progress: number; goal: number };
type T = (en: string, ru: string, ky: string) => string;

export function getBadges(completed: number[], quests: Quest[], t: T): Badge[] {
  const title = (id: number) => quests.find((quest) => quest.id === id)?.title ?? "";
  return [
    { id: "sprout", icon: "plant", name: t("First Sprout", "Первый росток", "Биринчи өсүмдүк"), how: t("Complete any quest.", "Выполните любое задание.", "Каалаган тапшырманы аткарыңыз."), progress: Math.min(1, completed.length), goal: 1 },
    { id: "steps", icon: "walk", name: t("Green Steps", "Зелёные шаги", "Жашыл кадамдар"), how: t(`Complete the quest “${title(2)}”.`, `Выполните задание «${title(2)}».`, `«${title(2)}» тапшырмасын аткарыңыз.`), progress: completed.includes(2) ? 1 : 0, goal: 1 },
    { id: "plastic", icon: "bag", name: t("Plastic Free", "Без пластика", "Пластиксиз"), how: t(`Complete the quest “${title(1)}”.`, `Выполните задание «${title(1)}».`, `«${title(1)}» тапшырмасын аткарыңыз.`), progress: completed.includes(1) ? 1 : 0, goal: 1 },
    { id: "hero", icon: "spark", name: t("Quest Hero", "Герой заданий", "Тапшырма баатыры"), how: t("Complete 3 quests.", "Выполните 3 задания.", "3 тапшырма аткарыңыз."), progress: Math.min(3, completed.length), goal: 3 },
  ];
}
