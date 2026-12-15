// ТЕСТОВЫЕ ДАННЫЕ: награды от партнёров на трёх языках.
// Когда бэкенд будет готов, список придёт с сервера (GET /rewards).

import type { Language, Reward } from "../types";

export const rewardTranslations: Record<Language, Reward[]> = {
  en: [
    { id: 1, partner: "HiTea", category: "Bubble tea", discount: "15% OFF", cost: 300, icon: "cup", tone: "hitea" },
    { id: 2, partner: "DiStore", category: "Beauty & care", discount: "10% OFF", cost: 400, icon: "beauty", tone: "distore" },
    { id: 3, partner: "PandaLavka", category: "Lifestyle & gifts", discount: "15% OFF", cost: 350, icon: "gift", tone: "panda" },
    { id: 4, partner: "Куликов", category: "Bakery & desserts", discount: "10% OFF", cost: 250, icon: "cake", tone: "kulikov" },
  ],
  ru: [
    { id: 1, partner: "HiTea", category: "Бабл-ти", discount: "СКИДКА 15%", cost: 300, icon: "cup", tone: "hitea" },
    { id: 2, partner: "DiStore", category: "Красота и уход", discount: "СКИДКА 10%", cost: 400, icon: "beauty", tone: "distore" },
    { id: 3, partner: "PandaLavka", category: "Подарки и аксессуары", discount: "СКИДКА 15%", cost: 350, icon: "gift", tone: "panda" },
    { id: 4, partner: "Куликов", category: "Выпечка и десерты", discount: "СКИДКА 10%", cost: 250, icon: "cake", tone: "kulikov" },
  ],
  ky: [
    { id: 1, partner: "HiTea", category: "Бабл-ти", discount: "15% АРЗАНДАТУУ", cost: 300, icon: "cup", tone: "hitea" },
    { id: 2, partner: "DiStore", category: "Сулуулук жана кам көрүү", discount: "10% АРЗАНДАТУУ", cost: 400, icon: "beauty", tone: "distore" },
    { id: 3, partner: "PandaLavka", category: "Белектер жана аксессуарлар", discount: "15% АРЗАНДАТУУ", cost: 350, icon: "gift", tone: "panda" },
    { id: 4, partner: "Куликов", category: "Нан жана таттуулар", discount: "10% АРЗАНДАТУУ", cost: 250, icon: "cake", tone: "kulikov" },
  ],
};
