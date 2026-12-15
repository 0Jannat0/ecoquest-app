// Нижнее меню: Главная / Задания / Профиль.
// Само ничего не хранит: получает текущий экран и сообщает наверх, что нажали (onChange).

import { Icon } from "./Icon";
import { useI18n } from "../i18n/I18nContext";
import type { IconName, Screen } from "../types";

export function BottomNav({ screen, onChange }: { screen: Screen; onChange: (screen: Screen) => void }) {
  const { t } = useI18n();
  return (
    <nav className="bottom-nav" aria-label={t("Main navigation", "Основная навигация", "Негизги навигация")}>
      {([
        ["home", t("Home", "Главная", "Башкы бет"), "home"],
        ["quests", t("Quests", "Задания", "Тапшырмалар"), "leaf"],
        ["profile", t("Profile", "Профиль", "Профиль"), "user"],
      ] as [Screen, string, IconName][]).map(([id, label, icon]) => (
        <button key={id} className={screen === id ? "active" : ""} onClick={() => onChange(id)}>
          <span><Icon name={icon} size={21} /></span>
          {label}
        </button>
      ))}
    </nav>
  );
}
