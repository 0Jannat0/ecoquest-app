import { useEffect, useMemo, useRef, useState } from "react";
import * as api from "./api";
import { BottomNav } from "./components/BottomNav";
import { CouponSheet } from "./components/CouponSheet";
import { SettingsSheet } from "./components/SettingsSheet";
import { Toast, type ToastData } from "./components/Toast";
import { getBadges } from "./badges";
import { QuestModal } from "./components/QuestModal";
import { questTranslations } from "./data/quests";
import { rewardTranslations } from "./data/rewards";
import { useI18n } from "./i18n/I18nContext";
import { Certificates, Events, sampleEvents, type Partner } from "./screens/Events";
import { Dashboard } from "./screens/Dashboard";
import { Onboarding } from "./screens/Onboarding";
import { Profile } from "./screens/Profile";
import { QuestsShop } from "./screens/QuestsShop";
import { Registration } from "./screens/Registration";
import type { Coupon, Quest, QuestTab, Reward, Screen } from "./types";
import { getLevelInfo } from "./levels";

// Купон действует 31 день (до полуночи по Бишкеку). Позже срок придёт с сервера.
function couponExpiry() {
  const day = new Date(Date.now() + 31 * 86_400_000 + 6 * 3_600_000).toISOString().slice(0, 10);
  return Date.parse(`${day}T00:00:00+06:00`);
}

export function EcoQuestApp() {
  const { language, t } = useI18n();
  const quests = questTranslations[language];
  const rewards = rewardTranslations[language];

  // stage: до входа (welcome, register) или внутри приложения (app)
  const [stage, setStage] = useState<"welcome" | "register" | "app">("welcome");
  const [screen, setScreen] = useState<Screen>("home");
  const [tab, setTab] = useState<QuestTab>("quests");
  const [name, setName] = useState("");
  // Идентификатор аккаунта = email. По нему храним статус партнёра и записи на мероприятия:
  // имя не подходит, у двух разных людей оно может совпадать.
  const [accountId, setAccountId] = useState("");
  const [points, setPoints] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notifications, setNotifications] = useState(true); // уведомления можно выключить в Настройках
  const toastTimer = useRef<number>(0);
  const [events, setEvents] = useState(sampleEvents);
  const [partners, setPartners] = useState<Record<string, Partner>>({});
  const busy = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const toastKey = useMemo(() => `${toast?.title ?? ""}${toast?.message ?? ""}`, [toast]);

  // Всплывающее уведомление на 3,6 секунды
  // Ошибки показываем всегда, остальные уведомления можно выключить в Настройках
  function notify(title: string, message: string, kind?: "error", icon?: ToastData["icon"]) {
    if (!notifications && kind !== "error") return;
    window.clearTimeout(toastTimer.current); // новое уведомление не должно закрыться по таймеру старого
    setToast({ title, message, kind, icon });
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  }

  function fail(error: unknown) {
    notify(
      t("Something went wrong", "Что-то пошло не так", "Бир нерсе туура эмес болду"),
      error instanceof Error ? error.message : "",
      "error",
    );
  }

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [screen]);

  function goToQuests() {
    setScreen("quests");
    setTab("quests");
  }

  // Регистрация:
  async function register(newName: string, email: string, password: string) {
    const { user } = await api.register(newName, email, password);
    const id = email.trim().toLowerCase();
    // Новый аккаунт начинается с нуля: убираем всё, что осталось от прошлого аккаунта с этим email
    setPartners((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== id)));
    setEvents((list) => list.map((e) => ({
      ...e,
      joined: e.joined.filter((person) => person !== id),
      attended: e.attended.filter((person) => person !== id),
      registered: e.joined.includes(id) ? Math.max(0, e.registered - 1) : e.registered,
    })));
    setAccountId(id);
    setName(user.name);
    setPoints(user.points);
    setCompleted([]);
    setCoupons([]);
    setScreen("home");
    setTab("quests");
    setStage("app");
  }

  // Вход:
  async function login(email: string, password: string) {
    const { user } = await api.login(email, password);
    const me = await api.getMe();
    setAccountId(email.trim().toLowerCase());
    setName(user.name);
    setPoints(me.points);
    setCompleted(me.completedQuests);
    setCoupons(
      me.coupons.flatMap((c) => {
        const reward = rewardTranslations.en.find((r) => r.id === c.rewardId);
        return reward ? [{ ...reward, code: c.code, expires: couponExpiry() }] : [];
      }),
    );
    setScreen("home");
    setTab("quests");
    setStage("app");
  }

  // Выход:
  function logout() {
    api.logout();
    setName("");
    setAccountId("");
    setPoints(0);
    setCompleted([]);
    setCoupons([]);
    setCouponCode(null);
    setScreen("home");
    setTab("quests");
    setStage("welcome");
  }

  async function completeQuest(quest: Quest) {
    if (completed.includes(quest.id) || busy.current) return;
    busy.current = true;
    try {
      const result = await api.completeQuest(quest.id);
      setPoints(result.points);
      setCompleted((value) => [...value, quest.id]);
      setSelectedQuest(null);
      notify(
        t("Quest completed!", "Задание выполнено!", "Тапшырма аткарылды!"),
        t(`You earned ${quest.reward} Eco Points. Keep it growing.`, `Вы заработали ${quest.reward} эко-баллов. Продолжайте!`, `Сиз ${quest.reward} эко-упай алдыңыз. Уланта бериңиз!`),
      );
      // Новые достижения: показываем после уведомления о задании
      const before = getBadges(completed, quests, t);
      getBadges([...completed, quest.id], quests, t).forEach((badge, i) => {
        if (badge.progress >= badge.goal && before[i].progress < before[i].goal) {
          window.setTimeout(() => notify(
            t("Achievement unlocked!", "Новое достижение!", "Жаңы жетишкендик!"),
            t(`You earned “${badge.name}”. Keep going!`, `Вы получили «${badge.name}». Так держать!`, `Сиз «${badge.name}» алдыңыз. Улантыңыз!`),
            undefined, "spark",
          ), 3700 * (1 + i));
        }
      });
    } catch (error) {
      fail(error);
    } finally {
      busy.current = false;
    }
  }

  async function attend(id: number, bonus: number) {
    if (busy.current) return;
    busy.current = true;
    try {
      const result = await api.confirmEvent(id, bonus);
      setPoints(result.points);
      setEvents((list) => list.map((e) => (e.id === id ? { ...e, attended: [...e.attended, accountId] } : e)));
      notify(
        t("Participation confirmed!", "Участие подтверждено!", "Катышуу тастыкталды!"),
        t(`You earned ${bonus} Eco Points for taking part. Thank you for making Bishkek greener!`, `Вы заработали ${bonus} эко-баллов за участие. Спасибо, что делаете Бишкек зеленее!`, `Катышканыңыз үчүн ${bonus} эко-упай алдыңыз. Бишкекти жашыл кылганыңыз үчүн рахмат!`),
      );
    } catch (error) {
      fail(error);
    } finally {
      busy.current = false;
    }
  }

  async function redeem(reward: Reward) {
    if (busy.current) return;

    if (points < reward.cost) {
      notify(
        t("Not enough points yet", "Пока недостаточно баллов", "Упай жетишсиз"),
        t(`You need ${reward.cost - points} more points to unlock this reward.`, `Нужно ещё ${reward.cost - points} баллов, чтобы получить награду.`, `Бул сыйлык үчүн дагы ${reward.cost - points} упай керек.`),
        "error",
      );
      return;
    }
    busy.current = true;
    try {
      const result = await api.redeemReward(reward.id);
      setPoints(result.points);
      setCoupons((value) => [...value, { ...reward, code: result.code, expires: couponExpiry() }]);
      notify(
        t("Reward unlocked!", "Награда получена!", "Сыйлык алынды!"),
        t(`Your discount from ${reward.partner} is ready. Open My coupons in your profile and show the QR code at checkout.`, `Ваша скидка от ${reward.partner} готова. Откройте «Мои купоны» в профиле и покажите QR-код на кассе.`, `${reward.partner} арзандатууңуз даяр. Профилдеги «Менин купондорум» бөлүмүн ачып, кассада QR-кодду көрсөтүңүз.`),
      );
    } catch (error) {
      fail(error);
    } finally {
      busy.current = false;
    }
  }

  if (stage === "welcome") return <div className="app-shell"><Onboarding onNext={() => setStage("register")} /></div>;
  if (stage === "register") return <div className="app-shell"><Registration onBack={() => setStage("welcome")} onRegister={register} onLogin={login} /></div>;
  // Купоны с названиями на текущем языке
  const profileCoupons = coupons.map((coupon) => ({ ...coupon, ...rewards.find((reward) => reward.id === coupon.id) }));
  const openCoupon = profileCoupons.find((coupon) => coupon.code === couponCode);
  // Уровень (сумма наград за выполненные задания)
  const earned = quests.filter((quest) => completed.includes(quest.id)).reduce((sum, quest) => sum + quest.reward, 0)
    + events.filter((e) => e.attended.includes(accountId)).reduce((sum, e) => sum + e.bonus, 0);
  const level = getLevelInfo(earned, language);

  // Внутри приложения: один из трёх экранов + нижнее меню
  return (
    <div className="app-shell app-active">
      <div className="app-scroll" ref={scrollRef}>
        {screen === "home" && <Dashboard name={name} points={points} level={level} completed={completed} dailyQuest={quests[0]} onQuests={goToQuests} onProfile={() => setScreen("profile")}>
          <Events user={accountId} events={events} partner={partners[accountId]}
            onPartner={(p) => setPartners((all) => ({ ...all, [accountId]: p }))}
            onCreate={(created) => setEvents((list) => [...list, created])}
            onJoin={(id) => setEvents((list) => list.map((e) => (e.id === id && !e.joined.includes(accountId) && e.registered < e.capacity ? { ...e, joined: [...e.joined, accountId], registered: e.registered + 1 } : e)))}
            onLeave={(id) => setEvents((list) => list.map((e) => (e.id === id && e.joined.includes(accountId) && !e.attended.includes(accountId) ? { ...e, joined: e.joined.filter((person) => person !== accountId), registered: Math.max(0, e.registered - 1) } : e)))}
            onAttend={(e) => attend(e.id, e.bonus)} onNotice={(title, message) => notify(title, message)} />
        </Dashboard>}
        {screen === "quests" && <QuestsShop tab={tab} setTab={setTab} completed={completed} points={points} quests={quests} rewards={rewards} onQuest={setSelectedQuest} onRedeem={redeem} />}
        {screen === "profile" && <Profile name={name} points={points} level={level} onHome={() => setScreen("home")} completed={completed} coupons={profileCoupons} quests={quests} onLogout={logout} onCouponOpen={(coupon) => setCouponCode(coupon.code)} onSettings={() => setSettingsOpen(true)}><Certificates user={accountId} name={name} events={events} /></Profile>}
      </div>
      <BottomNav screen={screen} onChange={setScreen} />
      {selectedQuest && <QuestModal quest={selectedQuest} done={completed.includes(selectedQuest.id)} onClose={() => setSelectedQuest(null)} onComplete={() => completeQuest(selectedQuest)} />}
      {openCoupon && <CouponSheet coupon={openCoupon} onClose={() => setCouponCode(null)} onUse={() => setCoupons((value) => value.map((c) => (c.code === openCoupon.code ? { ...c, used: true } : c)))} />}
      {settingsOpen && <SettingsSheet notifications={notifications} onNotifications={setNotifications} onClose={() => setSettingsOpen(false)} />}
      {toast && <Toast key={toastKey} toast={toast} />}
    </div>
  );
}
