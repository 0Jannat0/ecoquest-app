// Корень приложения: включает переключение языка для всех экранов
// и запускает основной компонент.

import { EcoQuestApp } from "./EcoQuestApp";
import { I18nProvider } from "./i18n/I18nContext";

export default function App() {
  return (
    <I18nProvider>
      <EcoQuestApp />
    </I18nProvider>
  );
}
