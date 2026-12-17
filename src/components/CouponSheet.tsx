// Купон с QR-кодом по макету Figma: карточка в «Моих купонах» (CouponCard)
// и окно «Ваш купон» (CouponSheet). Заменяет старый CouponModal.

import { useState } from "react";
import { USE_MOCKS } from "../api/client";
import { useI18n } from "../i18n/I18nContext";
import type { Coupon } from "../types";
import { Icon } from "./Icon";
import { QrCode } from "./QrCode";
import { Sheet } from "./Sheet";

const labelStyle = "rounded-full bg-[var(--pale)] px-3 py-1 text-xs font-bold text-[var(--forest)]";
const fieldStyle = "min-h-11 w-full min-w-0 rounded-[14px] border border-[var(--line)] bg-white px-3 py-2 text-sm";

// Состояние купона: действует, уже использован или срок истёк
function couponState(coupon: Coupon) {
  return coupon.used ? "used" : Date.now() >= coupon.expires ? "expired" : "active";
}

// Цветной квадрат с иконкой партнёра (цвет берётся из coupon.tone: hitea, kulikov...)
function PartnerMark({ coupon }: { coupon: Coupon }) {
  return <span className={`${coupon.tone} grid h-11 w-11 shrink-0 place-items-center rounded-xl`}><Icon name={coupon.icon} /></span>;
}

// Текстовая часть: партнёр, скидка, срок действия, статус
function CouponInfo({ coupon }: { coupon: Coupon }) {
  const { language, t } = useI18n();
  const state = couponState(coupon);
  const status = { active: t("Active", "Активен", "Активдүү"), used: t("Used", "Использован", "Колдонулду"), expired: t("Expired", "Истёк", "Мөөнөтү бүттү") }[state];
  const lastDay = new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "Asia/Bishkek" }).format(coupon.expires - 1);
  return (
    <div className="grid min-w-0 gap-1 break-words text-sm">
      <b>{coupon.partner}</b>
      <span>{t("Discount coupon", "Купон на скидку", "Арзандатуу купону")} · {coupon.discount}</span>
      <span className="text-[var(--ink-soft)]">{t("Valid through", "Действует до", "Жарактуу мөөнөтү")}: {lastDay}</span>
      <span className={`${labelStyle} justify-self-start border border-[var(--line)] ${state !== "active" ? "!bg-[var(--warm)]" : ""}`}>{status}</span>
    </div>
  );
}

// Карточка купона в списке профиля
export function CouponCard({ coupon, onOpen }: { coupon: Coupon; onOpen: () => void }) {
  const { t } = useI18n();
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-start gap-3 rounded-[15px] border border-dashed border-[#adc7a5] bg-[var(--pale)] p-3 text-start" aria-label={`${t("Open coupon", "Открыть купон", "Купонду ачуу")} · ${coupon.partner} · ${coupon.code}`}>
      <PartnerMark coupon={coupon} />
      <div className="min-w-0 flex-1"><CouponInfo coupon={coupon} /></div>
      <span className="mt-2 shrink-0 text-[var(--green)]"><Icon name="chevron" size={18} /></span>
    </button>
  );
}

// Окно купона. QR показываем, пока купон действует.
// «Проверка на демо-кассе» имитирует, что партнёр отсканировал код: купон станет «Использован».
export function CouponSheet({ coupon, onClose, onUse }: { coupon: Coupon; onClose: () => void; onUse: () => void }) {
  const { t } = useI18n();
  const [cashier, setCashier] = useState(false);
  const [error, setError] = useState(false);
  const active = couponState(coupon) === "active";
  return (
    <Sheet title={t("Coupon details", "Ваш купон", "Купонуңуз")} onClose={onClose}>
      <div className="mb-4 flex items-start gap-3"><PartnerMark coupon={coupon} /><CouponInfo coupon={coupon} /></div>
      {active ? (
        <div className="grid justify-items-center gap-3 rounded-[20px] border border-[var(--line)] bg-white p-4 text-center">
          <QrCode value={coupon.code} size={190} />
          {USE_MOCKS && <code className="break-all rounded-lg bg-[var(--pale)] px-3 py-2 text-sm font-bold tracking-wide">{coupon.code}</code>}
          <p className="text-sm text-[var(--ink-soft)]">{t("Show this QR code at checkout to claim your discount.", "Покажите QR-код на кассе, чтобы воспользоваться скидкой.", "Арзандатууну алуу үчүн QR кодду кассада көрсөтүңүз.")}</p>
        </div>
      ) : (
        <p className="rounded-xl bg-[var(--pale)] p-4 text-sm">{t("This coupon is no longer available for redemption.", "Этот купон больше нельзя использовать.", "Бул купонду мындан ары колдонууга болбойт.")}</p>
      )}
      <p className="mt-3 text-sm text-[var(--ink-soft)]">{USE_MOCKS
        ? t("Demo coupon · No live verification by stores.", "Демо-купон · Магазины не проверяют его в реальной кассе.", "Демо купон · Дүкөндөрдүн кассасы аны текшербейт.")
        : t("The partner scans this QR code once. If it is not used within 24 hours, the points are returned.", "Партнёр сканирует этот QR-код один раз. Если не использовать его за 24 часа, баллы вернутся.", "Өнөктөш бул QR кодду бир жолу сканерлейт. 24 саатта колдонулбаса, упай кайтарылат.")}</p>
      {active && USE_MOCKS && (
        <>
          <button className="secondary-button !text-sm" aria-expanded={cashier} onClick={() => setCashier(!cashier)}>{t("Test checkout", "Проверка на демо-кассе", "Демо кассада текшерүү")}</button>
          {cashier && (
            <form className="mt-3 grid gap-2" onSubmit={(event) => {
              event.preventDefault();
              const entered = String(new FormData(event.currentTarget).get("code")).trim().toUpperCase();
              if (entered !== coupon.code.toUpperCase()) { setError(true); return; }
              setError(false);
              onUse();
            }}>
              <label className="grid gap-1.5 text-sm font-semibold">{t("Scan or enter the coupon code", "Отсканируйте или введите код купона", "Купондун кодун скандаңыз же киргизиңиз")}<input className={fieldStyle} autoComplete="off" name="code" required onChange={() => setError(false)} /></label>
              {error && <p role="alert" className="text-sm text-[#85483f]">{t("This code does not match an active coupon.", "Код не соответствует активному купону.", "Код активдүү купонго дал келбейт.")}</p>}
              <button className="primary-button" type="submit">{t("Verify and redeem", "Проверить и погасить", "Текшерүү жана колдонуу")}</button>
            </form>
          )}
        </>
      )}
    </Sheet>
  );
}
