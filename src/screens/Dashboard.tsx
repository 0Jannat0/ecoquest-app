// Экран «Главная»: баланс, задание дня, результат за месяц.
// Компонент только показывает то, что ему дали через props (name, points...).

import { Avatar } from "../components/Avatar";
import { Icon } from "../components/Icon";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { Progress } from "../components/Progress";
import { useI18n } from "../i18n/I18nContext";
import type { Quest } from "../types";

export function Dashboard({ name, points, completed, dailyQuest, onQuests, onProfile }: { name: string; points: number; completed: number[]; dailyQuest: Quest; onQuests: () => void; onProfile: () => void }) {
  const { t } = useI18n();
  const firstName = name.split(" ")[0];
  const dailyDone = completed.includes(1);
  return (
    <main className="main-screen dashboard page-enter">
      <header className="screen-header">
        <div><p>{t("GOOD MORNING", "ДОБРОЕ УТРО", "КУТМАН ТАҢ")}</p><h1>{t("Hello", "Привет", "Салам")}, {firstName}!</h1></div>
        <div className="header-actions"><LanguageSwitcher /><button className="avatar-button" onClick={onProfile} aria-label={t("Open profile", "Открыть профиль", "Профилди ачуу")}><Avatar name={name} /></button></div>
      </header>

      <section className="balance-card">
        <div className="balance-orbit orbit-one" /><div className="balance-orbit orbit-two" />
        <div className="balance-top"><span className="points-leaf"><Icon name="leaf" size={20} /></span><span>{t("YOUR ECO POINTS", "ВАШИ ЭКО-БАЛЛЫ", "СИЗДИН ЭКО-УПАЙЛАР")}</span></div>
        <div className="balance-number">{points.toLocaleString()} <small>{t("pts", "баллов", "упай")}</small></div>
        <div className="level-row"><span>{t("Green Explorer · Level 3", "Зелёный исследователь · Уровень 3", "Жашыл изилдөөчү · 3-деңгээл")}</span><b>{Math.min(500, 210 + Math.max(0, points - 850))} / 500</b></div>
        <Progress points={points} />
        <p>{t(`${290 - Math.min(289, Math.max(0, points - 850))} points until Level 4`, `${290 - Math.min(289, Math.max(0, points - 850))} баллов до 4 уровня`, `4-деңгээлге чейин ${290 - Math.min(289, Math.max(0, points - 850))} упай`)}</p>
      </section>

      <div className="section-title"><div><p>{t("TODAY'S PICK", "ВЫБОР ДНЯ", "БҮГҮНКҮ ТАНДОО")}</p><h2>{t("Daily challenge", "Задание дня", "Күндүн тапшырмасы")}</h2></div><span className="streak"><Icon name="sun" size={15} /> {t("4 day streak", "4 дня подряд", "4 күн катары")}</span></div>
      <section className={`daily-card ${dailyDone ? "done" : ""}`}>
        <div className="quest-art mint"><Icon name="bag" size={30} /></div>
        <div className="daily-copy"><span className="mini-tag">{dailyDone ? t("COMPLETED", "ВЫПОЛНЕНО", "АТКАРЫЛДЫ") : t("EASY · 1 DAY", "ЛЕГКО · 1 ДЕНЬ", "ОҢОЙ · 1 КҮН")}</span><h3>{dailyQuest.title}</h3><p>{dailyQuest.description}</p><div className="daily-bottom"><b>+50 {t("points", "баллов", "упай")}</b><button onClick={onQuests}>{dailyDone ? t("View", "Открыть", "Көрүү") : t("Start quest", "Начать", "Баштоо")} <Icon name="arrow" size={15} /></button></div></div>
      </section>
      <button className="secondary-button" onClick={onQuests}>{t("View All Quests", "Все задания", "Бардык тапшырмалар")} <Icon name="arrow" size={18} /></button>

      <div className="section-title"><div><p>{t("YOUR DIFFERENCE", "ВАШ ВКЛАД", "СИЗДИН САЛЫМ")}</p><h2>{t("Impact this month", "Результат за месяц", "Бул айдагы таасир")}</h2></div></div>
      <section className="impact-grid">
        <div><span className="impact-icon"><Icon name="bag" size={20} /></span><b>{12 + completed.length * 2}</b><p>{t("Plastic bags avoided", "Пакетов сохранено", "Баштык үнөмдөлдү")}</p></div>
        <div><span className="impact-icon"><Icon name="check" size={20} /></span><b>{8 + completed.length}</b><p>{t("Eco-actions completed", "Эко-действий выполнено", "Эко-аракет аткарылды")}</p></div>
        <div><span className="impact-icon"><Icon name="walk" size={20} /></span><b>{Math.trunc(4.2 + completed.length * 0.6)}<small> {t("km", "км", "км")}</small></b><p>{t("Green travel distance", "Экологичный путь", "Жашыл жол")}</p></div>
      </section>
      <section className="quote-card"><Icon name="spark" size={22} /><p><b>{t("You're building momentum.", "Вы набираете темп.", "Сиз жакшы темп алдыңыз.")}</b><br />{t("Every mindful choice helps Bishkek breathe a little easier.", "Каждый осознанный выбор помогает Бишкеку дышать свободнее.", "Ар бир туура тандоо Бишкектин таза дем алышына жардам берет.")}</p></section>
    </main>
  );
}
