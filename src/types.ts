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
  reward: number;
  icon: IconName;
  tone: string;
};

export type Reward = {
  id: number;
  partner: string;
  category: string;
  discount: string;
  cost: number;
  icon: IconName;
  tone: string;
};

export type Coupon = Reward & { code: string; expires: number; used?: boolean };
