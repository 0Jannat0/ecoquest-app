// Все типы проекта в одном месте.
// Тип описывает «форму» данных: какие поля есть у задания, награды и т.д.
// Когда бэкендер пришлёт формат данных, сверяем его именно с этим файлом.

export type Screen = "home" | "quests" | "profile";
export type QuestTab = "quests" | "shop";
export type Language = "en" | "ru" | "ky";

export type IconName =
  | "home"
  | "leaf"
  | "user"
  | "arrow"
  | "back"
  | "lock"
  | "mail"
  | "spark"
  | "walk"
  | "trash"
  | "bottle"
  | "plant"
  | "bag"
  | "check"
  | "ticket"
  | "chevron"
  | "settings"
  | "logout"
  | "sun"
  | "cup"
  | "beauty"
  | "gift"
  | "cake";

export type Quest = {
  id: number;
  title: string;
  description: string;
  details: string;
  reward: number; // сколько баллов дают
  icon: IconName;
  tone: string; // цветовая тема карточки (класс в index.css)
};

export type Reward = {
  id: number;
  partner: string;
  category: string;
  discount: string;
  cost: number; // сколько баллов стоит
  icon: IconName;
  tone: string;
};

// Купон = награда + код, который показываем партнёру
export type Coupon = Reward & { code: string };
