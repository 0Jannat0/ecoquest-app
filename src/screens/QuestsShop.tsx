// Экран «Задания»: две вкладки: список заданий и Эко-магазин (награды).

import { Icon } from "../components/Icon";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { useI18n } from "../i18n/I18nContext";
import type { Quest, QuestTab, Reward } from "../types";

export function QuestsShop({
  tab, setTab, completed, pending = [], points, quests, rewards, onQuest, onRedeem,
}: {
  pending?: number[];
  tab: QuestTab; setTab: (tab: QuestTab) => void; completed: number[]; points: number;
  quests: Quest[]; rewards: Reward[];
  onQuest: (quest: Quest) => void; onRedeem: (reward: Reward) => void;
}) {
  const { t } = useI18n();
  return (
    <main className="main-screen quests-screen page-enter">
      <header className="title-header"><div><p>{t("EXPLORE & EARN", "ИССЛЕДУЙТЕ И ЗАРАБАТЫВАЙТЕ", "ИЗИЛДЕП, УПАЙ ТОПТОҢУЗ")}</p><h1>{tab === "quests" ? t("Eco Quests", "Эко-задания", "Эко-тапшырмалар") : t("Eco Shop", "Эко-магазин", "Эко-дүкөн")}</h1></div><div className="header-actions"><LanguageSwitcher /><div className="points-pill"><Icon name="leaf" size={15} /> {points.toLocaleString()}</div></div></header>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "quests"} className={tab === "quests" ? "active" : ""} onClick={() => setTab("quests")}>{t("Quests", "Задания", "Тапшырмалар")}</button>
        <button role="tab" aria-selected={tab === "shop"} className={tab === "shop" ? "active" : ""} onClick={() => setTab("shop")}>{t("Eco Shop", "Эко-магазин", "Эко-дүкөн")}</button>
      </div>
      {tab === "quests" ? (
        <>
          <section className="quest-banner"><div><span>{t("WEEKLY GOAL", "ЦЕЛЬ НА НЕДЕЛЮ", "АПТАЛЫК МАКСАТ")}</span><h2>{t("Complete 3 quests", "Выполните 3 задания", "3 тапшырма аткарыңыз")}</h2><p><b>{Math.min(3, completed.length)} / 3</b> {t("completed", "выполнено", "аткарылды")}</p><div className="banner-progress"><i style={{ width: `${Math.min(100, completed.length / 3 * 100)}%` }} /></div></div><div className="banner-medal"><Icon name="spark" size={28} /><small>+150</small></div></section>
          <div className="list-heading"><h2>{t("Available quests", "Доступные задания", "Жеткиликтүү тапшырмалар")}</h2><span>{t(`${Math.max(0, quests.length - completed.length)} left`, `Осталось: ${Math.max(0, quests.length - completed.length)}`, `Калды: ${Math.max(0, quests.length - completed.length)}`)}</span></div>
          <div className="quest-list">
            {quests.map((quest) => {
              const done = completed.includes(quest.id);
              const waiting = !done && pending.includes(quest.id);
              return (
                <article className={`quest-card ${done ? "completed" : ""}`} key={quest.id}>
                  <div className={`quest-art ${quest.tone}`}><Icon name={done ? "check" : quest.icon} size={26} /></div>
                  <div className="quest-copy"><div><span>{done ? t("COMPLETED", "ВЫПОЛНЕНО", "АТКАРЫЛДЫ") : waiting ? t("UNDER REVIEW", "НА ПРОВЕРКЕ", "ТЕКШЕРҮҮДӨ") : t("ECO QUEST", "ЭКО-ЗАДАНИЕ", "ЭКО-ТАПШЫРМА")}</span><b>+{quest.reward}</b></div><h3>{quest.title}</h3><p>{quest.description}</p><button onClick={() => onQuest(quest)}>{done || waiting ? t("View details", "Подробнее", "Толугураак") : t("Start Quest", "Начать", "Баштоо")} <Icon name={done ? "check" : "arrow"} size={15} /></button></div>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <section className="shop-banner"><div className="shop-sun" /><span>{t("REWARDS FOR GOOD", "НАГРАДЫ ЗА ДОБРО", "ЖАКШЫЛЫК ҮЧҮН СЫЙЛЫК")}</span><h2>{t("Your choices have value.", "Ваш выбор имеет ценность.", "Сиздин тандооңуз баалуу.")}</h2><p>{t("Exchange Eco Points for exclusive treats from local partners.", "Обменивайте эко-баллы на предложения местных партнёров.", "Эко-упайларды жергиликтүү өнөктөштөрдүн сунуштарына алмаштырыңыз.")}</p><div className="shop-balance"><small>{t("AVAILABLE BALANCE", "ДОСТУПНЫЙ БАЛАНС", "ЖЕТКИЛИКТҮҮ БАЛАНС")}</small><b>{points.toLocaleString()} {t("pts", "баллов", "упай")}</b></div></section>
          <div className="list-heading"><h2>{t("Local rewards", "Местные награды", "Жергиликтүү сыйлыктар")}</h2><span>{t(`${rewards.length} partners`, `${rewards.length} партнёра`, `${rewards.length} өнөктөш`)}</span></div>
          <div className="rewards-grid">
            {rewards.map((reward) => (
              <article className="reward-card" key={reward.id}>
                <div className={`reward-visual ${reward.tone}`}><span className="reward-brand">{reward.partner === "Куликов" ? "K" : reward.partner.slice(0, 2)}</span><Icon name={reward.icon} size={40} /><b>{reward.discount}</b></div>
                <div className="reward-info"><span>{reward.category}</span><h3>{reward.partner}</h3><div><p><Icon name="leaf" size={14} /> {reward.cost} {t("pts", "б.", "уп.")}</p><button onClick={() => onRedeem(reward)}>{t("Redeem", "Обменять", "Алмаштыруу")}</button></div></div>
              </article>
            ))}
          </div>
          <p className="shop-note"><Icon name="spark" size={18} /> {t("More local partners are joining soon.", "Скоро появятся новые местные партнёры.", "Жакында жаңы жергиликтүү өнөктөштөр кошулат.")}</p>
        </>
      )}
    </main>
  );
}
