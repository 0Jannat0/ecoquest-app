// Экран «Профиль»: уровень, статистика, достижения, купоны, история, выход.
// Купон с кодом показывается здесь: это то, что пользователь предъявляет партнёру.

import { useState } from "react";
import { Avatar } from "../components/Avatar";
import { Icon } from "../components/Icon";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { Logo } from "../components/Logo";
import { Progress } from "../components/Progress";
import { useI18n } from "../i18n/I18nContext";
import type { Coupon, Quest } from "../types";

export function Profile({
  name, points, completed, coupons, quests, onLogout, onCouponOpen,
}: { name: string; points: number; completed: number[]; coupons: Coupon[]; quests: Quest[]; onLogout: () => void; onCouponOpen: (coupon: Coupon) => void }) {
  const { t } = useI18n();
  const [historyOpen, setHistoryOpen] = useState(false);
  return (
    <main className="main-screen profile-screen page-enter">
      <header className="profile-top"><Logo compact /><div className="header-actions"><LanguageSwitcher /><button className="circle-button" aria-label={t("Settings", "Настройки", "Жөндөөлөр")}><Icon name="settings" size={20} /></button></div></header>
      <section className="profile-identity"><Avatar name={name} large /><h1>{name}</h1><p>{t("Green Explorer · Level 3", "Зелёный исследователь · Уровень 3", "Жашыл изилдөөчү · 3-деңгээл")}</p><span><Icon name="leaf" size={14} /> {t("Bishkek, Kyrgyzstan", "Бишкек, Кыргызстан", "Бишкек, Кыргызстан")}</span></section>
      <section className="journey-card">
        <div className="journey-head"><div><span>{t("YOUR ECO JOURNEY", "ВАШ ЭКО-ПУТЬ", "СИЗДИН ЭКО-ЖОЛ")}</span><h2>{t("Level 3", "Уровень 3", "3-деңгээл")}</h2></div><div><b>{points.toLocaleString()}</b><small>{t("Eco Points", "Эко-баллы", "Эко-упайлар")}</small></div></div>
        <Progress points={points} />
        <p><span>{t("Green Explorer", "Зелёный исследователь", "Жашыл изилдөөчү")}</span><b>{t(`${Math.max(1, 290 - Math.max(0, points - 850))} pts to Nature Guardian`, `${Math.max(1, 290 - Math.max(0, points - 850))} баллов до Хранителя природы`, `Жаратылыш сакчысына чейин ${Math.max(1, 290 - Math.max(0, points - 850))} упай`)}</b></p>
      </section>
      <section className="profile-stats"><div><b>{8 + completed.length}</b><span>{t("Quests done", "Заданий", "Тапшырма")}</span></div><div><b>{12 + completed.length * 2}</b><span>{t("Bags saved", "Пакетов", "Баштык")}</span></div><div><b>{4 + completed.length}</b><span>{t("Day streak", "Дней подряд", "Күн катары")}</span></div></section>
      <div className="section-title profile-title"><div><p>{t("COLLECTION", "КОЛЛЕКЦИЯ", "ЖЫЙНАК")}</p><h2>{t("Achievements", "Достижения", "Жетишкендиктер")}</h2></div><button>{t("See all", "Все", "Баары")}</button></div>
      <section className="badges">
        <div><span><Icon name="plant" /></span><b>{t("First Sprout", "Первый росток", "Биринчи өсүмдүк")}</b></div>
        <div><span><Icon name="walk" /></span><b>{t("Green Steps", "Зелёные шаги", "Жашыл кадамдар")}</b></div>
        <div><span><Icon name="bag" /></span><b>{t("Plastic Free", "Без пластика", "Пластиксиз")}</b></div>
        <div className={completed.length < 3 ? "locked" : ""}><span><Icon name={completed.length < 3 ? "lock" : "spark"} /></span><b>{t("Quest Hero", "Герой заданий", "Тапшырма баатыры")}</b></div>
      </section>
      <div className="section-title profile-title"><div><p>{t("YOUR REWARDS", "ВАШИ НАГРАДЫ", "СИЗДИН СЫЙЛЫКТАР")}</p><h2>{t("My coupons", "Мои купоны", "Менин купондорум")}</h2></div><span>{coupons.length}</span></div>
      {coupons.length ? (
        <div className="coupon-list">
          {/* Нажатие на купон открывает окно с QR-кодом */}
          {coupons.map((coupon) => <div className="coupon" key={coupon.code} role="button" tabIndex={0} style={{ cursor: "pointer" }} onClick={() => onCouponOpen(coupon)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onCouponOpen(coupon); }}><span><Icon name={coupon.icon} /></span><div><b>{coupon.discount} · {coupon.partner}</b><small>{t("Code", "Код", "Код")}: {coupon.code}</small></div><Icon name="ticket" /></div>)}
        </div>
      ) : (
        <div className="empty-coupons"><span><Icon name="ticket" /></span><div><b>{t("No coupons yet", "Купонов пока нет", "Азырынча купон жок")}</b><p>{t("Redeem a local reward in the Eco Shop.", "Обменяйте баллы на награду в Эко-магазине.", "Эко-дүкөндө упайларды сыйлыкка алмаштырыңыз.")}</p></div></div>
      )}
      <section className="settings-list">
        <button onClick={() => setHistoryOpen(!historyOpen)}><span><Icon name="check" /></span><div><b>{t("Quest history", "История заданий", "Тапшырмалар тарыхы")}</b><small>{t(`${completed.length} recent activities`, `Недавних действий: ${completed.length}`, `Акыркы аракеттер: ${completed.length}`)}</small></div><Icon name="chevron" /></button>
        {historyOpen && <div className="history-panel">{completed.length ? completed.map((id) => <p key={id}><Icon name="check" size={15} /> {quests.find((q) => q.id === id)?.title}<span>{t("Completed", "Выполнено", "Аткарылды")}</span></p>) : <p>{t("No completed quests yet.", "Выполненных заданий пока нет.", "Азырынча аткарылган тапшырма жок.")}</p>}</div>}
        <button><span><Icon name="settings" /></span><div><b>{t("Settings", "Настройки", "Жөндөөлөр")}</b><small>{t("Notifications, privacy & help", "Уведомления, приватность и помощь", "Билдирүүлөр, купуялык жана жардам")}</small></div><Icon name="chevron" /></button>
        <button className="logout" onClick={onLogout}><span><Icon name="logout" /></span><div><b>{t("Log out", "Выйти", "Чыгуу")}</b><small>{t("See you on your next eco quest", "До встречи в следующем эко-задании", "Кийинки эко-тапшырмада көрүшкөнчө")}</small></div><Icon name="chevron" /></button>
      </section>
    </main>
  );
}
