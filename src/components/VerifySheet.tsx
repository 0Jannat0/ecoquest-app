// Проверка QR-купона на кассе. Доступна только ролям PARTNER и ADMIN (так требует сервер).
// Партнёр сканирует QR любым сканером и вставляет текст сюда (или вводит вручную).

import { useState, type FormEvent } from "react";
import { verifyCoupon } from "../api";
import { errorText } from "../api/errors";
import { useI18n } from "../i18n/I18nContext";
import { Sheet } from "./Sheet";

export function VerifySheet({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!token.trim() || busy) return;
    setBusy(true); setError(""); setDone("");
    try {
      const r = await verifyCoupon(token.trim());
      setDone(t(`Coupon accepted: ${r.rewardTitle} (${r.partner}).`, `Купон принят: ${r.rewardTitle} (${r.partner}).`, `Купон кабыл алынды: ${r.rewardTitle} (${r.partner}).`));
      setToken("");
    } catch (e) {
      setError(errorText(e, t));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet title={t("Check a coupon", "Проверка купона", "Купонду текшерүү")} onClose={onClose}>
      <form className="grid gap-3" onSubmit={submit}>
        <label className="grid gap-1.5 text-sm font-semibold">{t("Text from the customer's QR code", "Текст из QR-кода клиента", "Кардардын QR кодунун тексти")}
          <input className="min-h-11 w-full min-w-0 rounded-[14px] border border-[var(--line)] bg-white px-3 py-2 text-sm" autoComplete="off" value={token} onChange={(e) => { setToken(e.target.value); setError(""); setDone(""); }} />
        </label>
        {error && <p role="alert" className="text-sm text-[#85483f]">{error}</p>}
        {done && <p role="status" className="rounded-xl bg-[var(--pale)] p-3 text-sm font-semibold">{done}</p>}
        <button className="primary-button" type="submit" disabled={busy}>{t("Verify and redeem", "Проверить и погасить", "Текшерүү жана колдонуу")}</button>
      </form>
    </Sheet>
  );
}
