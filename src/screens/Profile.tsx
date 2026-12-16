// Экран «Профиль»: уровень, статистика, достижения, купоны, история, выход.
// Купон с кодом показывается здесь

import { useState } from "react";
import { Avatar } from "../components/Avatar";
import { CouponCard } from "../components/CouponSheet";
import { Icon } from "../components/Icon";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { Logo } from "../components/Logo";
import { Progress } from "../components/Progress";
import { useI18n } from "../i18n/I18nContext";
import type { LevelInfo } from "../levels";
import { getBadges } from "../badges";
import type { Coupon, Quest } from "../types";

export function Profile({ children,
  name, points, level, completed, coupons, quests, onLogout, onCouponOpen, onHome, onSettings,
}: { children?: import("react").ReactNode; name: string; points: number; level: LevelInfo; completed: number[]; coupons: Coupon[]; quests: Quest[]; onLogout: () => void; onCouponOpen: (coupon: Coupon) => void; onHome: () => void; onSettings: () => void }) {
  const { t } = useI18n();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [badgeId, setBadgeId] = useState<string | null>(null); // какое достижение открыто
  const levelLabel = t(`Level ${level.level}`, `Уровень ${level.level}`, `${level.level}-деңгээл`);
  const streak = Math.min(completed.length, 1); // заглушка, пока «дни подряд» не приходят с бэкенда

  // Достижения (список и условия в badges.ts)
  const badges = getBadges(completed, quests, t);
  const selectedBadge = badges.find((badge) => badge.id === badgeId);
  const earnedBadges = badges.filter((badge) => badge.progress >= badge.goal).length;
  return (
    <main className="main-screen profile-screen page-enter">
      <header className="profile-top"><Logo compact onClick={onHome} /><div className="header-actions"><LanguageSwitcher /><button className="circle-button" onClick={onSettings} aria-label={t("Settings", "Настройки", "Жөндөөлөр")}><Icon name="settings" size={20} /></button></div></header>
      <section className="profile-identity"><Avatar name={name} large /><h1>{name}</h1><p>{level.name} · {levelLabel}</p><span><Icon name="leaf" size={14} /> {t("Bishkek, Kyrgyzstan", "Бишкек, Кыргызстан", "Бишкек, Кыргызстан")}</span></section>
      <section className="journey-card">
        <div className="journey-head"><div><span>{t("YOUR ECO JOURNEY", "ВАШ ЭКО-ПУТЬ", "СИЗДИН ЭКО-ЖОЛ")}</span><h2>{levelLabel}</h2></div><div><b>{points.toLocaleString()}</b><small>{t("Eco Points", "Эко-баллы", "Эко-упайлар")}</small></div></div>
        <Progress percent={level.percent} />
        <p><span>{level.name}</span><b>{level.isMax ? "MAX" : t(`${level.toNext} pts to ${level.nextName}`, `${level.toNext} баллов до «${level.nextName}»`, `«${level.nextName}» чейин ${level.toNext} упай`)}</b></p>
      </section>
      <section className="profile-stats"><div><b>{completed.length}</b><span>{t("Quests done", "Заданий", "Тапшырма")}</span></div><div><b>{completed.length * 2}</b><span>{t("Bags saved", "Пакетов", "Баштык")}</span></div><div><b>{streak}</b><span>{t("Day streak", "Дней подряд", "Күн катары")}</span></div></section>
      <div className="section-title profile-title"><div><p>{t("COLLECTION", "КОЛЛЕКЦИЯ", "ЖЫЙНАК")}</p><h2>{t("Achievements", "Достижения", "Жетишкендиктер")}</h2></div><span>{earnedBadges}/{badges.length}</span></div>
      <section className="badges">
        {badges.map((badge) => {
          const done = badge.progress >= badge.goal;
          return (
            <button key={badge.id} type="button" className={`${done ? "" : "locked"} ${badgeId === badge.id ? "selected" : ""}`} onClick={() => setBadgeId(badgeId === badge.id ? null : badge.id)}>
              <span><Icon name={done ? badge.icon : "lock"} /></span><b>{badge.name}</b>
            </button>
          );
        })}
      </section>
      {selectedBadge ? (
        <div className="badge-detail">
          <b>{selectedBadge.name}</b>
          <p>{selectedBadge.how}</p>
          <small>{selectedBadge.progress >= selectedBadge.goal ? t("Earned ✓", "Получено ✓", "Алынды ✓") : `${selectedBadge.progress} / ${selectedBadge.goal}`}</small>
        </div>
      ) : (
        <p className="badges-hint">{t("Tap a badge to see how to earn it.", "Нажмите на достижение, чтобы узнать, как его получить.", "Жетишкендикти кантип алууну билүү үчүн басыңыз.")}</p>
      )}
      <div className="section-title profile-title"><div><p>{t("YOUR REWARDS", "ВАШИ НАГРАДЫ", "СИЗДИН СЫЙЛЫКТАР")}</p><h2>{t("My coupons", "Мои купоны", "Менин купондорум")}</h2></div><span>{coupons.length}</span></div>
      {coupons.length ? (
        <div className="coupon-list">
          {/* Нажатие на купон открывает окно с QR-кодом */}
          {coupons.map((coupon) => <CouponCard key={coupon.code} coupon={coupon} onOpen={() => onCouponOpen(coupon)} />)}
        </div>
      ) : (
        <div className="empty-coupons"><span><Icon name="ticket" /></span><div><b>{t("No coupons yet", "Купонов пока нет", "Азырынча купон жок")}</b><p>{t("Redeem a local reward in the Eco Shop.", "Обменяйте баллы на награду в Эко-магазине.", "Эко-дүкөндө упайларды сыйлыкка алмаштырыңыз.")}</p></div></div>
      )}
      {children}
      <section className="settings-list">
        <button onClick={() => setHistoryOpen(!historyOpen)}><span><Icon name="check" /></span><div><b>{t("Quest history", "История заданий", "Тапшырмалар тарыхы")}</b><small>{t(`${completed.length} recent activities`, `Недавних действий: ${completed.length}`, `Акыркы аракеттер: ${completed.length}`)}</small></div><Icon name="chevron" /></button>
        {historyOpen && <div className="history-panel">{completed.length ? completed.map((id) => <p key={id}><Icon name="check" size={15} /> {quests.find((q) => q.id === id)?.title}<span>{t("Completed", "Выполнено", "Аткарылды")}</span></p>) : <p>{t("No completed quests yet.", "Выполненных заданий пока нет.", "Азырынча аткарылган тапшырма жок.")}</p>}</div>}
        <button onClick={onSettings}><span><Icon name="settings" /></span><div><b>{t("Settings", "Настройки", "Жөндөөлөр")}</b><small>{t("Language, notifications & support", "Язык, уведомления и поддержка", "Тил, билдирүүлөр жана колдоо")}</small></div><Icon name="chevron" /></button>
        <button className="logout" onClick={onLogout}><span><Icon name="logout" /></span><div><b>{t("Log out", "Выйти", "Чыгуу")}</b><small>{t("See you on your next eco quest", "До встречи в следующем эко-задании", "Кийинки эко-тапшырмада көрүшкөнчө")}</small></div><Icon name="chevron" /></button>
      </section>
    </main>
  );
}
