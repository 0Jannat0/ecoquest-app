// Экран «Главная»: баланс, задание дня, результат за месяц.

import { Avatar } from "../components/Avatar";
import { Icon } from "../components/Icon";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { Progress } from "../components/Progress";
import { useI18n } from "../i18n/I18nContext";
import type { LevelInfo } from "../levels";
import type { Quest } from "../types";

export function Dashboard({ children, name, points, level, completed, dailyQuest, onQuests, onProfile }: { children?: import("react").ReactNode; name: string; points: number; level: LevelInfo; completed: number[]; dailyQuest: Quest; onQuests: () => void; onProfile: () => void }) {
  const { t } = useI18n();
  const firstName = name.split(" ")[0];
  // Приветствие зависит от времени на устройстве: утро, день, вечер или ночь
  const hour = new Date().getHours();
  const greeting = hour >= 5 && hour < 12 ? t("GOOD MORNING", "ДОБРОЕ УТРО", "КУТМАН ТАҢ")
    : hour >= 12 && hour < 18 ? t("GOOD AFTERNOON", "ДОБРЫЙ ДЕНЬ", "КУТМАН КҮН")
    : hour >= 18 && hour < 23 ? t("GOOD EVENING", "ДОБРЫЙ ВЕЧЕР", "КУТМАН КЕЧ")
    : t("GOOD NIGHT", "ДОБРОЙ НОЧИ", "КУТМАН ТҮН");
  const dailyDone = completed.includes(1);
  const levelLabel = t(`Level ${level.level}`, `Уровень ${level.level}`, `${level.level}-деңгээл`);
  const streak = Math.min(completed.length, 1); // заглушка, пока «дни подряд» не приходят с бэкенда
  return (
    <main className="main-screen dashboard page-enter">
      <header className="screen-header">
        <div><p>{greeting}</p><h1>{t("Hello", "Привет", "Салам")}, {firstName}!</h1></div>
        <div className="header-actions"><LanguageSwitcher /><button className="avatar-button" onClick={onProfile} aria-label={t("Open profile", "Открыть профиль", "Профилди ачуу")}><Avatar name={name} /></button></div>
      </header>
      <section className="balance-card">
        <div className="balance-orbit orbit-one" /><div className="balance-orbit orbit-two" />
        <div className="balance-top"><span className="points-leaf"><Icon name="leaf" size={20} /></span><span>{t("YOUR ECO POINTS", "ВАШИ ЭКО-БАЛЛЫ", "СИЗДИН ЭКО-УПАЙЛАР")}</span></div>
        <div className="balance-number">{points.toLocaleString()} <small>{t("pts", "баллов", "упай")}</small></div>
        <div className="level-row"><span>{level.name} · {levelLabel}</span><b>{level.isMax ? "MAX" : `${level.inLevel} / ${level.size}`}</b></div>
        <Progress percent={level.percent} />
        <p>{level.isMax ? t("Maximum level reached!", "Максимальный уровень достигнут!", "Эң жогорку деңгээлге жеттиңиз!") : t(`${level.toNext} points until ${level.nextName}`, `${level.toNext} баллов до уровня «${level.nextName}»`, `«${level.nextName}» деңгээлине чейин ${level.toNext} упай`)}</p>
      </section>

      <div className="section-title"><div><p>{t("TODAY'S PICK", "ВЫБОР ДНЯ", "БҮГҮНКҮ ТАНДОО")}</p><h2>{t("Daily challenge", "Задание дня", "Күндүн тапшырмасы")}</h2></div><span className="streak"><Icon name="sun" size={15} /> {t(`Day streak: ${streak}`, `Дней подряд: ${streak}`, `Күн катары: ${streak}`)}</span></div>
      <section className={`daily-card ${dailyDone ? "done" : ""}`}>
        <div className="quest-art mint"><Icon name="bag" size={30} /></div>
        <div className="daily-copy"><span className="mini-tag">{dailyDone ? t("COMPLETED", "ВЫПОЛНЕНО", "АТКАРЫЛДЫ") : t("EASY · 1 DAY", "ЛЕГКО · 1 ДЕНЬ", "ОҢОЙ · 1 КҮН")}</span><h3>{dailyQuest.title}</h3><p>{dailyQuest.description}</p><div className="daily-bottom"><b>+50 {t("points", "баллов", "упай")}</b><button onClick={onQuests}>{dailyDone ? t("View", "Открыть", "Көрүү") : t("Start quest", "Начать", "Баштоо")} <Icon name="arrow" size={15} /></button></div></div>
      </section>
      <button className="secondary-button" onClick={onQuests}>{t("View All Quests", "Все задания", "Бардык тапшырмалар")} <Icon name="arrow" size={18} /></button>

      {children}
      <div className="section-title"><div><p>{t("YOUR DIFFERENCE", "ВАШ ВКЛАД", "СИЗДИН САЛЫМ")}</p><h2>{t("Impact this month", "Результат за месяц", "Бул айдагы таасир")}</h2></div></div>
      <section className="impact-grid">
        <div><span className="impact-icon"><Icon name="bag" size={20} /></span><b>{completed.length * 2}</b><p>{t("Plastic bags avoided", "Пакетов сохранено", "Баштык үнөмдөлдү")}</p></div>
        <div><span className="impact-icon"><Icon name="check" size={20} /></span><b>{completed.length}</b><p>{t("Eco-actions completed", "Эко-действий выполнено", "Эко-аракет аткарылды")}</p></div>
        <div><span className="impact-icon"><Icon name="walk" size={20} /></span><b>{(completed.length * 0.6).toFixed(1)}<small> {t("km", "км", "км")}</small></b><p>{t("Green travel distance", "Экологичный путь", "Жашыл жол")}</p></div>
      </section>
      <section className="quote-card"><Icon name="spark" size={22} /><p><b>{t("You're building momentum.", "Вы набираете темп.", "Сиз жакшы темп алдыңыз.")}</b><br />{t("Every mindful choice helps Bishkek breathe a little easier.", "Каждый осознанный выбор помогает Бишкеку дышать свободнее.", "Ар бир туура тандоо Бишкектин таза дем алышына жардам берет.")}</p></section>
    </main>
  );
}
