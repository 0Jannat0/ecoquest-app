import type { Language } from "./types";

const LEVELS = [
  { level: 1, from: 0, name: { en: "Eco Sprout", ru: "Эко-росток", ky: "Эко-өсүмдүк" } },
  { level: 2, from: 100, name: { en: "Green Walker", ru: "Зелёный путник", ky: "Жашыл жолоочу" } },
  { level: 3, from: 200, name: { en: "Green Explorer", ru: "Зелёный исследователь", ky: "Жашыл изилдөөчү" } },
  { level: 4, from: 300, name: { en: "Nature Guardian", ru: "Хранитель природы", ky: "Жаратылыш сакчысы" } },
];

export function getLevelInfo(earned: number, language: Language) {
  let index = 0;
  LEVELS.forEach((item, i) => {
    if (earned >= item.from) index = i;
  });
  const current = LEVELS[index];
  const next = LEVELS[index + 1]; // undefined, если это последний уровень
  const size = next ? next.from - current.from : 1;
  const inLevel = next ? earned - current.from : 1;
  return {
    level: current.level,
    name: current.name[language],
    nextName: next ? next.name[language] : "",
    inLevel,
    size,
    percent: next ? Math.round((inLevel / size) * 100) : 100,
    toNext: next ? next.from - earned : 0,
    isMax: !next,
  };
}

export type LevelInfo = ReturnType<typeof getLevelInfo>;