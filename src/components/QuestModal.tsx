// Окно с подробностями задания (открывается по кнопке «Начать» на карточке).

import { Icon } from "./Icon";
import { useI18n } from "../i18n/I18nContext";
import type { Quest } from "../types";

export function QuestModal({ quest, done, onClose, onComplete }: { quest: Quest; done: boolean; onClose: () => void; onComplete: () => void }) {
  const { t } = useI18n();
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="quest-modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="quest-title">
        <button className="modal-close" onClick={onClose} aria-label={t("Close", "Закрыть", "Жабуу")}><Icon name="back" size={20} /></button>
        <div className={`detail-art ${quest.tone}`}>
          <div className="art-ring" /><Icon name={quest.icon} size={58} /><span>+{quest.reward} {t("PTS", "БАЛЛОВ", "УПАЙ")}</span>
        </div>
        <div className="detail-body">
          <span className="mini-tag">{t("DAILY ECO QUEST", "ЭКО-ЗАДАНИЕ ДНЯ", "КҮНДҮК ЭКО-ТАПШЫРМА")}</span>
          <h2 id="quest-title">{quest.title}</h2>
          <p>{quest.details}</p>
          <div className="detail-stats"><div><small>{t("DIFFICULTY", "СЛОЖНОСТЬ", "ТАТААЛДЫК")}</small><b>{t("Easy", "Легко", "Оңой")}</b></div><div><small>{t("DURATION", "СРОК", "МӨӨНӨТ")}</small><b>{t("1 day", "1 день", "1 күн")}</b></div><div><small>{t("REWARD", "НАГРАДА", "СЫЙЛЫК")}</small><b>+{quest.reward}</b></div></div>
          <div className="tip"><Icon name="spark" size={21} /><p><b>{t("Eco tip", "Эко-совет", "Эко-кеңеш")}</b><br />{t("Invite a friend to join and double the positive impact.", "Пригласите друга и удвойте положительный эффект.", "Досуңузду чакырып, жакшы таасирди эки эсеге көбөйтүңүз.")}</p></div>
          <button className={`primary-button ${done ? "complete-button" : ""}`} onClick={done ? onClose : onComplete}>{done ? <><Icon name="check" /> {t("Quest Completed", "Задание выполнено", "Тапшырма аткарылды")}</> : <>{t("Complete Quest", "Выполнить задание", "Тапшырманы бүтүрүү")} <Icon name="check" /></>}</button>
        </div>
      </section>
    </div>
  );
}
