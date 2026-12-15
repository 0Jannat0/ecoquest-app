// Окно купона с QR-кодом. Открывается по нажатию на купон в профиле.
// Это то, что пользователь показывает сотруднику партнёра.

import { Icon } from "./Icon";
import { QrCode } from "./QrCode";
import { useI18n } from "../i18n/I18nContext";
import type { Coupon } from "../types";

export function CouponModal({ coupon, onClose }: { coupon: Coupon; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="quest-modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="coupon-title">
        <button className="modal-close" onClick={onClose} aria-label={t("Close", "Закрыть", "Жабуу")}><Icon name="back" size={20} /></button>
        <div className="detail-art mint">
          <div className="art-ring" /><Icon name={coupon.icon} size={58} /><span>{coupon.discount}</span>
        </div>
        <div className="detail-body">
          <span className="mini-tag">{t("YOUR COUPON", "ВАШ КУПОН", "СИЗДИН КУПОН")}</span>
          <h2 id="coupon-title">{coupon.partner}</h2>
          <p>{t("Show this QR code to the partner's staff to get your reward.", "Покажите этот QR-код сотруднику партнёра, чтобы получить награду.", "Сыйлыкты алуу үчүн бул QR-кодду өнөктөштүн кызматкерине көрсөтүңүз.")}</p>
          <div className="flex flex-col items-center gap-3 py-4">
            <QrCode value={coupon.code} size={190} />
            <b>{t("Code", "Код", "Код")}: {coupon.code}</b>
          </div>
          <button className="primary-button" onClick={onClose}>{t("Close", "Закрыть", "Жабуу")}</button>
        </div>
      </section>
    </div>
  );
}
