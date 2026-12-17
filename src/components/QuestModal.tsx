// Окно с подробностями задания (открывается по кнопке «Начать» на карточке).

import { useState } from "react";
import { USE_MOCKS } from "../api/client";
import { Icon } from "./Icon";
import { useI18n } from "../i18n/I18nContext";
import type { Quest } from "../types";

export function QuestModal({ quest, done, pending = false, onClose, onComplete }: { quest: Quest; done: boolean; pending?: boolean; onClose: () => void; onComplete: (link: string) => void }) {
  const { t } = useI18n();
  // Настоящий сервер просит ссылку-подтверждение (только https), задание проверяет модератор
  const needLink = !USE_MOCKS;
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState("");
  function submit() {
    if (needLink) {
      let ok = false;
      try { ok = new URL(link.trim()).protocol === "https:"; } catch { /* не ссылка */ }
      if (!ok) {
        setLinkError(t("Paste a link that starts with https://", "Вставьте ссылку, которая начинается с https://", "https:// менен башталган шилтеме жазыңыз"));
        return;
      }
    }
    onComplete(link.trim());
  }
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
          {needLink && !done && !pending && (
            <label className="evidence">{t("Link to proof (photo or post)", "Ссылка-подтверждение (фото или пост)", "Далил шилтемеси (сүрөт же пост)")}
              <input type="url" inputMode="url" value={link} maxLength={500} aria-invalid={!!linkError} placeholder="https://" onChange={(e) => { setLink(e.target.value); setLinkError(""); }} />
              {linkError && <span className="form-error">{linkError}</span>}
            </label>
          )}
          {pending && <p className="evidence-note">{t("Sent for review. Points arrive after a moderator approves it.", "Отправлено на проверку. Баллы придут, когда модератор одобрит.", "Текшерүүгө жөнөтүлдү. Модератор макулдаган соң упай келет.")}</p>}
          <button className={`primary-button ${done ? "complete-button" : ""}`} disabled={pending} onClick={done ? onClose : submit}>{done ? <><Icon name="check" /> {t("Quest Completed", "Задание выполнено", "Тапшырма аткарылды")}</> : pending ? t("Under review", "На проверке", "Текшерүүдө") : <>{needLink ? t("Submit for review", "Отправить на проверку", "Текшерүүгө жөнөтүү") : t("Complete Quest", "Выполнить задание", "Тапшырманы бүтүрүү")} <Icon name="check" /></>}</button>
        </div>
      </section>
    </div>
  );
}
