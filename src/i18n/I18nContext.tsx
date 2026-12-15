// Переключение языка (EN / RU / KG).
// Контекст = «общая переменная», которую видят все компоненты без передачи через props.
// В любом компоненте пишем: const { t } = useI18n();
// и используем t("English", "Русский", "Кыргызча").

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Language } from "../types";

type I18nValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (en: string, ru: string, ky: string) => string;
};

const I18nContext = createContext<I18nValue>({
  language: "en",
  setLanguage: () => undefined,
  t: (en) => en,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("ru"); // язык по умолчанию
  const t = (en: string, ru: string, ky: string) => ({ en, ru, ky })[language];
  return <I18nContext.Provider value={{ language, setLanguage, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
