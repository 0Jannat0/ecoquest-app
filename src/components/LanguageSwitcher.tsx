import { useI18n } from "../i18n/I18nContext";
import type { Language } from "../types";

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useI18n();
  return (
    <label className="language-switch">
      <span className="sr-only">{t("Language", "Язык", "Тил")}</span>
      <select value={language} onChange={(event) => setLanguage(event.target.value as Language)} aria-label={t("Language", "Язык", "Тил")}>
        <option value="en">EN</option>
        <option value="ru">RU</option>
        <option value="ky">KG</option>
      </select>
    </label>
  );
}
