// Панель «Настройки»: язык, уведомления, контакты поддержки.
// Открывается из Профиля (кнопка-шестерёнка и строка «Настройки»).

import { SUPPORT } from "../data/support";
import { useI18n } from "../i18n/I18nContext";
import type { Language } from "../types";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

const panel = "rounded-[20px] border border-[var(--line)] bg-white shadow-[0_8px_20px_rgba(23,63,53,.06)]";

function PhoneIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></svg>;
}

function ContactRow({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href: string }) {
  return (
    <a href={href} className="flex min-h-11 items-center gap-3 rounded-[14px] bg-[var(--pale)] p-3 text-sm">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[var(--green)]">{icon}</span>
      <span className="min-w-0"><small className="block text-[var(--ink-soft)]">{label}</small><b className="block break-words">{value}</b></span>
    </a>
  );
}

export function SettingsSheet({ notifications, onNotifications, onClose }: { notifications: boolean; onNotifications: (on: boolean) => void; onClose: () => void }) {
  const { language, setLanguage, t } = useI18n();
  const languages: [Language, string][] = [["ru", "Русский"], ["en", "English"], ["ky", "Кыргызча"]];
  return (
    <Sheet title={t("Settings", "Настройки", "Жөндөөлөр")} onClose={onClose}>
      <div className="grid gap-4 text-sm">
        <section className={`${panel} grid gap-3 p-4`}>
          <h3 className="font-extrabold">{t("Language", "Язык", "Тил")}</h3>
          <div className="grid grid-cols-3 gap-1.5 rounded-[15px] bg-[#e9eee6] p-1" role="group" aria-label={t("Language", "Язык", "Тил")}>
            {languages.map(([code, label]) => (
              <button key={code} type="button" aria-pressed={language === code} onClick={() => setLanguage(code)} className={`min-h-10 rounded-xl text-xs font-bold ${language === code ? "bg-white text-[var(--forest)] shadow-sm" : "text-[#708078]"}`}>{label}</button>
            ))}
          </div>
        </section>

        <section className={`${panel} flex items-center justify-between gap-3 p-4`}>
          <div className="min-w-0"><h3 className="font-extrabold">{t("Notifications", "Уведомления", "Билдирүүлөр")}</h3><p className="mt-1 text-[var(--ink-soft)]">{t("Pop-up messages about rewards and achievements.", "Всплывающие сообщения о наградах и достижениях.", "Сыйлыктар жана жетишкендиктер тууралуу билдирүүлөр.")}</p></div>
          <button type="button" role="switch" aria-checked={notifications} aria-label={t("Notifications", "Уведомления", "Билдирүүлөр")} onClick={() => onNotifications(!notifications)} className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${notifications ? "bg-[var(--green)]" : "bg-[#c9d3cc]"}`}>
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${notifications ? "left-7" : "left-1"}`} />
          </button>
        </section>

        <section className={`${panel} grid gap-3 p-4`}>
          <div><h3 className="font-extrabold">{t("Support", "Служба поддержки", "Колдоо кызматы")}</h3><p className="mt-1 text-[var(--ink-soft)]">{t("Questions or ideas? Write to the EcoQuest team.", "Вопросы или идеи? Напишите команде EcoQuest.", "Суроолор же идеялар барбы? EcoQuest командасына жазыңыз.")}</p></div>
          <ContactRow icon={<Icon name="mail" size={20} />} label="Email" value={SUPPORT.email} href={`mailto:${SUPPORT.email}`} />
          <ContactRow icon={<PhoneIcon />} label={t("Phone", "Телефон", "Телефон")} value={SUPPORT.phone} href={`tel:${SUPPORT.phone.replace(/[^\d+]/g, "")}`} />
        </section>

        <p className="text-center text-xs text-[var(--ink-soft)]">EcoQuest · {t("demo version", "демо-версия", "демо версия")}</p>
      </div>
    </Sheet>
  );
}
