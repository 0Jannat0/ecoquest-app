// Экран 2: регистрация и вход (один экран, два режима).

import { useState, type FormEvent } from "react";
import { Icon } from "../components/Icon";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { USE_MOCKS } from "../api/client";
import { errorText } from "../api/errors";
import { useI18n } from "../i18n/I18nContext";
import { checkEmail } from "../utils/validation";

export function Registration({ onBack, onRegister, onLogin, notice }: {
  onBack: () => void;
  onRegister: (name: string, email: string, password: string, district: string) => Promise<void>;
  onLogin: (email: string, password: string) => Promise<void>;
  notice?: string;
}) {
  const { t } = useI18n();
  const [mode, setMode] = useState<"register" | "login">("register");
  const isLogin = mode === "login";
  const minPassword = USE_MOCKS ? 6 : 12; // настоящий сервер просит не меньше 12 символов
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [district, setDistrict] = useState("");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({ name: "", email: "", password: "", district: "" });
  const [submitting, setSubmitting] = useState(false);

  function switchMode() {
    setMode(isLogin ? "register" : "login");
    setErrors({ name: "", email: "", password: "", district: "" });
    setError("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found = {
      name: isLogin || name.trim() ? "" : t("Enter your name", "Введите имя", "Атыңызды жазыңыз"),
      email: checkEmail(email, t),
      password: isLogin || password.length >= minPassword ? "" : t(`Password must be at least ${minPassword} characters`, `Пароль должен содержать не менее ${minPassword} символов`, `Сырсөз кеминде ${minPassword} белгиден турушу керек`),
      district: isLogin || USE_MOCKS || district.trim() ? "" : t("Enter your district", "Укажите район", "Районуңузду жазыңыз"),
    };
    if (isLogin && !password) found.password = t("Enter your password", "Введите пароль", "Сырсөздү жазыңыз");
    // Сервер принимает пароль не длиннее 72 байт
    if (!isLogin && !USE_MOCKS && new TextEncoder().encode(password).length > 72) found.password = t("Password is too long (max 72 bytes)", "Пароль слишком длинный (не больше 72 байт)", "Сырсөз өтө узун (эң көп 72 байт)");
    setErrors(found);
    if (found.name || found.email || found.password || found.district) return;
    setError("");
    setSubmitting(true);
    try {
      if (isLogin) await onLogin(email.trim(), password);
      else await onRegister(name.trim(), email.trim(), password, district.trim());
    } catch (e) {
      setError(errorText(e, t) || "Error");
      setSubmitting(false);
    }
  }

  return (
    <main className="auth page-enter">
      <div className="auth-toolbar"><button className="circle-button" onClick={onBack} aria-label={t("Go back", "Назад", "Артка")}><Icon name="back" /></button><LanguageSwitcher /></div>
      <div className="auth-bloom"><span><Icon name="leaf" size={32} /></span></div>
      <p className="eyebrow">{isLogin ? t("Welcome back", "С возвращением", "Кайра кош келиңиз") : t("Your eco journey starts here", "Ваш экопуть начинается здесь", "Эко жолуңуз ушул жерден башталат")}</p>
      <h1>{isLogin ? t("Log in to EcoQuest", "Вход в EcoQuest", "EcoQuest'ке кирүү") : t("Join the Green Movement", "Присоединяйтесь к зелёному движению", "Жашыл кыймылга кошулуңуз")}</h1>
      <p className="auth-intro">{isLogin ? t("Log in to see your points, quests and coupons.", "Войдите, чтобы увидеть свои баллы, задания и купоны.", "Упайларыңызды, тапшырмаларыңызды жана купондоруңузду көрүү үчүн кириңиз.") : t("Create your account and make Bishkek a little greener, one quest at a time.", "Создайте аккаунт и делайте Бишкек зеленее с каждым заданием.", "Аккаунт түзүп, ар бир тапшырма менен Бишкекти жашыл кылыңыз.")}</p>
      {notice && <p className="form-error" role="alert">{notice}</p>}
      <form onSubmit={submit} noValidate>
        {!isLogin && <label>{t("Full name", "Имя и фамилия", "Аты-жөнү")}<input value={name} maxLength={30} aria-invalid={!!errors.name} onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: "" })); }} placeholder={t("e.g. Aisuluu S.", "например, Айсулуу С.", "мисалы, Айсулуу С.")} autoComplete="name" />{errors.name && <p className="form-error">{errors.name}</p>}</label>}
        <label>{t("Email address", "Электронная почта", "Электрондук почта")}<div className="input-wrap"><Icon name="mail" size={19} /><input value={email} aria-invalid={!!errors.email} onChange={(e) => { setEmail(e.target.value); setErrors((x) => ({ ...x, email: "" })); }} placeholder="you@university.edu" type="email" autoComplete="email" /></div>{errors.email && <p className="form-error">{errors.email}</p>}</label>
        <label>{t("Password", "Пароль", "Сырсөз")}<div className="input-wrap"><Icon name="lock" size={19} /><input value={password} aria-invalid={!!errors.password} onChange={(e) => { setPassword(e.target.value); setErrors((x) => ({ ...x, password: "" })); }} placeholder={isLogin ? "••••••" : t(`At least ${minPassword} characters`, `Не менее ${minPassword} символов`, `Кеминде ${minPassword} белги`)} type="password" autoComplete={isLogin ? "current-password" : "new-password"} /></div>{errors.password && <p className="form-error">{errors.password}</p>}</label>
        {!isLogin && !USE_MOCKS && <label>{t("District", "Район", "Район")}<input value={district} maxLength={100} aria-invalid={!!errors.district} onChange={(e) => { setDistrict(e.target.value); setErrors((x) => ({ ...x, district: "" })); }} placeholder={t("e.g. Pervomaisky", "например, Первомайский", "мисалы, Первомай")} />{errors.district && <p className="form-error">{errors.district}</p>}</label>}
        {error && <p className="form-error">{error}</p>}
        <button className="primary-button" type="submit" disabled={submitting}>{isLogin ? t("Log in", "Войти", "Кирүү") : t("Create Account", "Создать аккаунт", "Аккаунт түзүү")} <Icon name="arrow" size={19} /></button>
      </form>
      <p className="auth-switch">{isLogin ? t("No account yet?", "Ещё нет аккаунта?", "Аккаунтуңуз жокпу?") : t("Already have an account?", "Уже есть аккаунт?", "Аккаунтуңуз барбы?")} <button type="button" onClick={switchMode}>{isLogin ? t("Sign up", "Зарегистрироваться", "Катталуу") : t("Log in", "Войти", "Кирүү")}</button></p>
      {isLogin && USE_MOCKS && <p className="demo-hint">{t("Demo account: aisuluu@university.edu / 123456", "Демо-аккаунт: aisuluu@university.edu / 123456", "Демо аккаунт: aisuluu@university.edu / 123456")}</p>}
      <p className="terms">{t("By continuing, you agree to our Terms & Privacy Policy.", "Продолжая, вы соглашаетесь с Условиями и Политикой конфиденциальности.", "Улантуу менен Шарттарга жана Купуялык саясатына макул болосуз.")}</p>
    </main>
  );
}