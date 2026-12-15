// «Мозг» приложения: здесь хранится всё общее состояние (баллы, выполненные
// задания, купоны, текущий экран) и логика действий (регистрация, выполнить задание,
// обменять награду). Все данные о баллах и купонах берём из api/ (мок или настоящий бэкенд).
// Экраны (screens/) сами ничего не решают: получают данные и функции через props.

import { useEffect, useMemo, useRef, useState } from "react";
import * as api from "./api";
import { BottomNav } from "./components/BottomNav";
import { CouponModal } from "./components/CouponModal";
import { Icon } from "./components/Icon";
import { QuestModal } from "./components/QuestModal";
import { questTranslations } from "./data/quests";
import { rewardTranslations } from "./data/rewards";
import { useI18n } from "./i18n/I18nContext";
import { Dashboard } from "./screens/Dashboard";
import { Onboarding } from "./screens/Onboarding";
import { Profile } from "./screens/Profile";
import { QuestsShop } from "./screens/QuestsShop";
import { Registration } from "./screens/Registration";
import type { Coupon, Quest, QuestTab, Reward, Screen } from "./types";
import { getLevelInfo } from "./levels";

export function EcoQuestApp() {
  const { language, t } = useI18n();
  const quests = questTranslations[language];
  const rewards = rewardTranslations[language];

  // stage: до входа (welcome, register) или внутри приложения (app)
  const [stage, setStage] = useState<"welcome" | "register" | "app">("welcome");
  const [screen, setScreen] = useState<Screen>("home");
  const [tab, setTab] = useState<QuestTab>("quests");
  const [name, setName] = useState("");
  const [points, setPoints] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);
  const [couponCode, setCouponCode] = useState<string | null>(null); // какой купон открыт
  const [toast, setToast] = useState<{ title: string; message: string; kind?: "error" } | null>(null);
  const busy = useRef(false); // защита от двойного нажатия, пока идёт запрос
  const scrollRef = useRef<HTMLDivElement>(null); // прокручиваемая область внутри рамки

  // key заставляет React заново показать анимацию, когда появляется новое уведомление
  const toastKey = useMemo(() => `${toast?.title ?? ""}${toast?.message ?? ""}`, [toast]);

  // Всплывающее уведомление на 3,6 секунды
  function notify(title: string, message: string, kind?: "error") {
    setToast({ title, message, kind });
    window.setTimeout(() => setToast(null), 3600);
  }

  function fail(error: unknown) {
    notify(
      t("Something went wrong", "Что-то пошло не так", "Бир нерсе туура эмес болду"),
      error instanceof Error ? error.message : "",
      "error",
    );
  }

  // При смене экрана возвращаемся в начало страницы
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [screen]);

  function goToQuests() {
    setScreen("quests");
    setTab("quests");
  }

  // Регистрация: данные пользователя приходят от API. Прошлый прогресс сбрасывается.
  async function register(newName: string, email: string, password: string) {
    const { user } = await api.register(newName, email, password);
    setName(user.name);
    setPoints(user.points);
    setCompleted([]);
    setCoupons([]);
    setScreen("home");
    setTab("quests");
    setStage("app");
  }

  // Вход: берём баллы, выполненные задания и купоны уже существующего пользователя
  async function login(email: string, password: string) {
    const { user } = await api.login(email, password);
    const me = await api.getMe();
    setName(user.name);
    setPoints(me.points);
    setCompleted(me.completedQuests);
    setCoupons(
      me.coupons.flatMap((c) => {
        const reward = rewardTranslations.en.find((r) => r.id === c.rewardId);
        return reward ? [{ ...reward, code: c.code }] : [];
      }),
    );
    setScreen("home");
    setTab("quests");
    setStage("app");
  }

  // Выход: забываем токен и очищаем данные, чтобы следующий пользователь их не увидел
  function logout() {
    api.logout();
    setName("");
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
    } catch (error) {
      fail(error);
    } finally {
      busy.current = false;
    }
  }

  async function redeem(reward: Reward) {
    if (busy.current) return;
    // Быстрая проверка на фронте, чтобы сразу показать понятное сообщение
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
      const result = await api.redeemReward(reward.id); // код купона выдаёт API
      setPoints(result.points);
      setCoupons((value) => [...value, { ...reward, code: result.code }]);
      notify(
        t("Reward unlocked!", "Награда получена!", "Сыйлык алынды!"),
        t(`Your ${reward.partner} coupon code is ${result.code}`, `Ваш код купона ${reward.partner}: ${result.code}`, `${reward.partner} купон кодуңуз: ${result.code}`),
      );
    } catch (error) {
      fail(error);
    } finally {
      busy.current = false;
    }
  }

  // Какой «этап» показывать
  if (stage === "welcome") return <div className="app-shell"><Onboarding onNext={() => setStage("register")} /></div>;
  if (stage === "register") return <div className="app-shell"><Registration onBack={() => setStage("welcome")} onRegister={register} onLogin={login} /></div>;
  // Купоны с названиями на текущем языке
  const profileCoupons = coupons.map((coupon) => ({ ...coupon, ...rewards.find((reward) => reward.id === coupon.id) }));
  const openCoupon = profileCoupons.find((coupon) => coupon.code === couponCode);
  // Уровень считаем по всем заработанным баллам (сумма наград за выполненные задания)
  const earned = quests.filter((quest) => completed.includes(quest.id)).reduce((sum, quest) => sum + quest.reward, 0);
  const level = getLevelInfo(earned, language);

  // Внутри приложения: один из трёх экранов + нижнее меню
  return (
    <div className="app-shell app-active">
      <div className="app-scroll" ref={scrollRef}>
        {screen === "home" && <Dashboard name={name} points={points} level={level} completed={completed} dailyQuest={quests[0]} onQuests={goToQuests} onProfile={() => setScreen("profile")} />}
        {screen === "quests" && <QuestsShop tab={tab} setTab={setTab} completed={completed} points={points} quests={quests} rewards={rewards} onQuest={setSelectedQuest} onRedeem={redeem} />}
        {screen === "profile" && <Profile name={name} points={points} level={level} onHome={() => setScreen("home")} completed={completed} coupons={profileCoupons} quests={quests} onLogout={logout} onCouponOpen={(coupon) => setCouponCode(coupon.code)} />}
      </div>
      <BottomNav screen={screen} onChange={setScreen} />
      {selectedQuest && <QuestModal quest={selectedQuest} done={completed.includes(selectedQuest.id)} onClose={() => setSelectedQuest(null)} onComplete={() => completeQuest(selectedQuest)} />}
      {openCoupon && <CouponModal coupon={openCoupon} onClose={() => setCouponCode(null)} />}
      {toast && <div key={toastKey} className={`toast ${toast.kind === "error" ? "toast-error" : ""}`}><span><Icon name={toast.kind === "error" ? "lock" : "check"} size={20} /></span><div><b>{toast.title}</b><p>{toast.message}</p></div></div>}
    </div>
  );
}
