import { useEffect, useMemo, useRef, useState } from "react";
import * as api from "./api";
import { setUnauthorizedHandler } from "./api/client";
import { errorText } from "./api/errors";
import { BottomNav } from "./components/BottomNav";
import { CouponSheet } from "./components/CouponSheet";
import { SettingsSheet } from "./components/SettingsSheet";
import { VerifySheet } from "./components/VerifySheet";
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

// Настоящий сервер не хранит историю заданий и купонов, поэтому приложение запоминает её
// у себя в браузере отдельно для каждого пользователя.
type Stored = { pending: { id: number; reward: number }[]; completed: number[]; coupons: Coupon[]; points?: number };
const storageKey = (userId: string) => `ecoquest:data:${userId}`;
function loadStored(userId: string): Stored {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey(userId)) ?? "null");
    if (data && Array.isArray(data.pending) && Array.isArray(data.completed) && Array.isArray(data.coupons)) return data;
  } catch { /* пусто или повреждено */ }
  return { pending: [], completed: [], coupons: [] };
}
function saveStored(userId: string, data: Stored) {
  try { localStorage.setItem(storageKey(userId), JSON.stringify(data)); } catch { /* не страшно */ }
}

// Сервер не говорит, какое задание одобрено. Баллы выросли на delta: ищем, какие из заданий «на проверке» дают ровно такую сумму.
function findApproved(pending: Stored["pending"], delta: number): number[] {
  const items = pending.slice(0, 16);
  let best: number[] = [];
  for (let mask = 1; mask < 1 << items.length; mask++) {
    const picked = items.filter((_, i) => mask & (1 << i));
    if (picked.reduce((sum, item) => sum + item.reward, 0) === delta && (!best.length || picked.length < best.length)) best = picked.map((item) => item.id);
  }
  return best;
}

export function EcoQuestApp() {
  const { language, t } = useI18n();
  // Настоящий сервер: каталог приходит с сервера (на одном языке). Тестовый режим: берём из src/data.
  const [catalog, setCatalog] = useState<{ quests: Quest[]; rewards: Reward[] } | null>(null);
  const quests = catalog?.quests ?? questTranslations[language];
  const rewards = catalog?.rewards ?? rewardTranslations[language];

  // stage: до входа (welcome, register) или внутри приложения (app)
  const [stage, setStage] = useState<"welcome" | "register" | "app">("welcome");
  const [screen, setScreen] = useState<Screen>("home");
  const [tab, setTab] = useState<QuestTab>("quests");
  const [name, setName] = useState("");
  // Идентификатор аккаунта = email. По нему храним статус партнёра и записи на мероприятия:
  // имя не подходит, у двух разных людей оно может совпадать.
  const [accountId, setAccountId] = useState("");
  const [points, setPoints] = useState(0);
  const [pending, setPending] = useState<Stored["pending"]>([]); // задания, отправленные на проверку модератору
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<api.Role>("USER");
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);
  // Свежие значения для таймера и обновления баланса
  const live = useRef({ points: 0, pending: [] as Stored["pending"], completed: [] as number[], quests });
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
  useEffect(() => { live.current.quests = quests; });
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
      errorText(error, t),
      "error",
    );
  }

  // Новые достижения показываем после основного уведомления
  function unlockToasts(before: number[], after: number[], offset = 1) {
    const was = getBadges(before, live.current.quests, t);
    getBadges(after, live.current.quests, t).forEach((badge, i) => {
      if (badge.progress >= badge.goal && was[i].progress < was[i].goal) {
        window.setTimeout(() => notify(
          t("Achievement unlocked!", "Новое достижение!", "Жаңы жетишкендик!"),
          t(`You earned “${badge.name}”. Keep going!`, `Вы получили «${badge.name}». Так держать!`, `Сиз «${badge.name}» алдыңыз. Улантыңыз!`),
          undefined, "spark",
        ), 3700 * (offset + i));
      }
    });
  }

  function setServerPoints(value: number) {
    live.current.points = value;
    setPoints(value);
  }
  function setPendingList(list: Stored["pending"]) {
    live.current.pending = list;
    setPending(list);
  }
  function setCompletedList(list: number[]) {
    live.current.completed = list;
    setCompleted(list);
  }

  // Настоящий сервер: сверяем баланс. Если баллы выросли, значит модератор одобрил задание.
  function applyBalance(value: number) {
    const delta = value - live.current.points;
    if (delta === 0) return;
    setServerPoints(value);
    if (delta < 0 || !live.current.pending.length) return;
    const approved = findApproved(live.current.pending, delta);
    if (!approved.length) return;
    const before = live.current.completed;
    const after = [...before, ...approved.filter((id) => !before.includes(id))];
    setPendingList(live.current.pending.filter((item) => !approved.includes(item.id)));
    setCompletedList(after);
    notify(
      t("Quest approved!", "Задание одобрено!", "Тапшырма макулдалды!"),
      t(`The moderator approved your quest: +${delta} Eco Points.`, `Модератор одобрил задание: +${delta} эко-баллов.`, `Модератор тапшырманы макулдады: +${delta} эко-упай.`),
    );
    unlockToasts(before, after);
  }

  async function syncBalance() {
    try { applyBalance(await api.getBalance()); } catch { /* сессию при 401 закроет общий обработчик */ }
  }
  const sync = useRef(syncBalance);
  useEffect(() => { sync.current = syncBalance; });

  // Сессия закончилась (токен живёт 60 минут): возвращаем на экран входа
  const expire = useRef(() => {});
  useEffect(() => { expire.current = () => { logout(); setSessionExpired(true); setStage("register"); }; });
  useEffect(() => { setUnauthorizedHandler(() => expire.current()); }, []);

  // Настоящий сервер: загружаем задания и награды
  useEffect(() => {
    if (stage !== "app" || api.USE_MOCKS) return;
    Promise.all([api.getQuests(), api.getRewards()])
      .then(([q, r]) => setCatalog({ quests: q ?? [], rewards: r ?? [] }))
      .catch((error) => fail(error));
  }, [stage]);

  // Настоящий сервер: следим за балансом (при возврате на вкладку и раз в 20 секунд)
  useEffect(() => {
    if (stage !== "app" || api.USE_MOCKS) return;
    const run = () => { if (document.visibilityState === "visible") sync.current(); };
    const timer = window.setInterval(run, 20_000);
    window.addEventListener("focus", run);
    document.addEventListener("visibilitychange", run);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", run); document.removeEventListener("visibilitychange", run); };
  }, [stage]);

  // Настоящий сервер: сохраняем задания и купоны пользователя
  useEffect(() => {
    if (api.USE_MOCKS || stage !== "app" || !userId) return;
    saveStored(userId, { pending, completed, coupons, points });
  }, [stage, userId, pending, completed, coupons, points]);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [screen]);

  function goToQuests() {
    setScreen("quests");
    setTab("quests");
  }

  // Регистрация:
  async function register(newName: string, email: string, password: string, district: string) {
    const { user, userId: id2, role: role2 } = await api.register(newName, email, password, district);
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
    setUserId(id2);
    setRole(role2);
    setSessionExpired(false);
    setName(user.name);
    setServerPoints(user.points);
    setCompletedList([]);
    setPendingList([]);
    setCoupons([]);
    setScreen("home");
    setTab("quests");
    setStage("app");
  }

  // Вход:
  async function login(email: string, password: string) {
    const { user, userId: id2, role: role2 } = await api.login(email, password);
    setAccountId(email.trim().toLowerCase());
    setUserId(id2);
    setRole(role2);
    setSessionExpired(false);
    setName(user.name);
    if (api.USE_MOCKS) {
      const me = await api.getMe();
      setServerPoints(me.points);
      setCompletedList(me.completedQuests);
      setPendingList([]);
      setCoupons(
        me.coupons.flatMap((c) => {
          const reward = rewardTranslations.en.find((r) => r.id === c.rewardId);
          return reward ? [{ ...reward, code: c.code, expires: couponExpiry() }] : [];
        }),
      );
    } else {
      // Что было у пользователя при прошлом входе; если баллы выросли, значит что-то одобрили
      const saved = loadStored(id2);
      setPendingList(saved.pending);
      setCompletedList(saved.completed);
      setCoupons(saved.coupons);
      setServerPoints(saved.points ?? user.points);
      applyBalance(user.points);
    }
    setScreen("home");
    setTab("quests");
    setStage("app");
  }

  // Выход:
  function logout() {
    api.logout();
    setName("");
    setAccountId("");
    setUserId("");
    setRole("USER");
    setServerPoints(0);
    setCompletedList([]);
    setPendingList([]);
    setCoupons([]);
    setVerifyOpen(false);
    setSelectedQuest(null);
    setCouponCode(null);
    setScreen("home");
    setTab("quests");
    setStage("welcome");
  }

  async function completeQuest(quest: Quest, link: string) {
    if (completed.includes(quest.id) || pending.some((item) => item.id === quest.id) || busy.current) return;
    busy.current = true;
    try {
      const result = await api.completeQuest(quest.id, link);
      if (result.pending) {
        // Баллы будут начислены после проверки модератором
        setPendingList([...pending, { id: quest.id, reward: quest.reward }]);
        setSelectedQuest(null);
        notify(
          t("Sent for review", "Отправлено на проверку", "Текшерүүгө жөнөтүлдү"),
          t(`A moderator will check your proof. After approval you get ${quest.reward} Eco Points.`, `Модератор проверит ваше подтверждение. После одобрения вы получите ${quest.reward} эко-баллов.`, `Модератор далилиңизди текшерет. Макулдангандан кийин ${quest.reward} эко-упай аласыз.`),
        );
        return;
      }
      setServerPoints(result.points ?? points);
      setCompletedList([...completed, quest.id]);
      setSelectedQuest(null);
      notify(
        t("Quest completed!", "Задание выполнено!", "Тапшырма аткарылды!"),
        t(`You earned ${quest.reward} Eco Points. Keep it growing.`, `Вы заработали ${quest.reward} эко-баллов. Продолжайте!`, `Сиз ${quest.reward} эко-упай алдыңыз. Уланта бериңиз!`),
      );
      unlockToasts(completed, [...completed, quest.id]);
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
      // Настоящий сервер не умеет начислять баллы за мероприятия: участие и сертификат остаются в приложении
      const result = await api.confirmEvent(id, bonus);
      if (api.USE_MOCKS) setServerPoints(result.points);
      setEvents((list) => list.map((e) => (e.id === id ? { ...e, attended: [...e.attended, accountId] } : e)));
      notify(
        t("Participation confirmed!", "Участие подтверждено!", "Катышуу тастыкталды!"),
        api.USE_MOCKS
          ? t(`You earned ${bonus} Eco Points for taking part. Thank you for making Bishkek greener!`, `Вы заработали ${bonus} эко-баллов за участие. Спасибо, что делаете Бишкек зеленее!`, `Катышканыңыз үчүн ${bonus} эко-упай алдыңыз. Бишкекти жашыл кылганыңыз үчүн рахмат!`)
          : t("Your certificate is in your profile. Thank you for making Bishkek greener!", "Сертификат уже в вашем профиле. Спасибо, что делаете Бишкек зеленее!", "Сертификатыңыз профилиңизде. Бишкекти жашыл кылганыңыз үчүн рахмат!"),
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
      setServerPoints(result.points);
      setCoupons((value) => [...value, { ...reward, code: result.code, expires: result.expiresAt ?? couponExpiry() }]);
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
  if (stage === "register") return <div className="app-shell"><Registration onBack={() => setStage("welcome")} onRegister={register} onLogin={login} notice={sessionExpired ? t("Your session has expired. Please log in again.", "Сессия истекла. Войдите снова.", "Сессиянын мөөнөтү бүттү. Кайра кириңиз.") : ""} /></div>;
  // Купоны с названиями на текущем языке
  const profileCoupons = coupons.map((coupon) => ({ ...coupon, ...rewards.find((reward) => reward.id === coupon.id) }));
  const openCoupon = profileCoupons.find((coupon) => coupon.code === couponCode);
  // Уровень (сумма наград за выполненные задания)
  // Настоящий сервер: сумма заработанного = текущий баланс + потраченное на купоны
  const questsEarned = api.USE_MOCKS
    ? quests.filter((quest) => completed.includes(quest.id)).reduce((sum, quest) => sum + quest.reward, 0)
    : points + coupons.reduce((sum, coupon) => sum + coupon.cost, 0);
  const earned = questsEarned
    + events.filter((e) => e.attended.includes(accountId)).reduce((sum, e) => sum + e.bonus, 0);
  const level = getLevelInfo(earned, language);

  // Внутри приложения: один из трёх экранов + нижнее меню
  return (
    <div className="app-shell app-active">
      <div className="app-scroll" ref={scrollRef}>
        {screen === "home" && <Dashboard name={name} points={points} level={level} completed={completed} dailyQuest={quests[0] ?? questTranslations[language][0]} onQuests={goToQuests} onProfile={() => setScreen("profile")}>
          {!api.USE_MOCKS && (role === "PARTNER" || role === "ADMIN") && <button className="secondary-button" onClick={() => setVerifyOpen(true)}>{t("Check a customer's coupon", "Проверить купон клиента", "Кардардын купонун текшерүү")}</button>}
          <Events user={accountId} events={events} partner={partners[accountId]}
            onPartner={(p) => setPartners((all) => ({ ...all, [accountId]: p }))}
            onCreate={(created) => setEvents((list) => [...list, created])}
            onJoin={(id) => setEvents((list) => list.map((e) => (e.id === id && !e.joined.includes(accountId) && e.registered < e.capacity ? { ...e, joined: [...e.joined, accountId], registered: e.registered + 1 } : e)))}
            onLeave={(id) => setEvents((list) => list.map((e) => (e.id === id && e.joined.includes(accountId) && !e.attended.includes(accountId) ? { ...e, joined: e.joined.filter((person) => person !== accountId), registered: Math.max(0, e.registered - 1) } : e)))}
            onAttend={(e) => attend(e.id, e.bonus)} onNotice={(title, message) => notify(title, message)} />
        </Dashboard>}
        {screen === "quests" && <QuestsShop tab={tab} setTab={setTab} completed={completed} pending={pending.map((item) => item.id)} points={points} quests={quests} rewards={rewards} onQuest={setSelectedQuest} onRedeem={redeem} />}
        {screen === "profile" && <Profile name={name} points={points} level={level} onHome={() => setScreen("home")} completed={completed} coupons={profileCoupons} quests={quests} onLogout={logout} onCouponOpen={(coupon) => setCouponCode(coupon.code)} onSettings={() => setSettingsOpen(true)}><Certificates user={accountId} name={name} events={events} /></Profile>}
      </div>
      <BottomNav screen={screen} onChange={setScreen} />
      {selectedQuest && <QuestModal quest={selectedQuest} done={completed.includes(selectedQuest.id)} pending={pending.some((item) => item.id === selectedQuest.id)} onClose={() => setSelectedQuest(null)} onComplete={(link) => completeQuest(selectedQuest, link)} />}
      {openCoupon && <CouponSheet coupon={openCoupon} onClose={() => setCouponCode(null)} onUse={() => setCoupons((value) => value.map((c) => (c.code === openCoupon.code ? { ...c, used: true } : c)))} />}
      {verifyOpen && <VerifySheet onClose={() => setVerifyOpen(false)} />}
      {settingsOpen && <SettingsSheet notifications={notifications} onNotifications={setNotifications} onClose={() => setSettingsOpen(false)} />}
      {toast && <Toast key={toastKey} toast={toast} />}
    </div>
  );
}
