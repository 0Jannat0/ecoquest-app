// Экран 2: регистрация. Поля формы хранятся в состоянии (useState).
// Сейчас проверка простая (на стороне фронта). Позже здесь будет запрос на бэкенд.

import { useState, type FormEvent } from "react";
import { Icon } from "../components/Icon";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { useI18n } from "../i18n/I18nContext";

export function Registration({ onBack, onSubmit }: { onBack: () => void; onSubmit: (name: string, email: string, password: string) => Promise<void> }) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // ошибка от сервера
  const [errors, setErrors] = useState({ name: "", email: "", password: "" }); // ошибки по полям
  const [submitting, setSubmitting] = useState(false); // пока идёт запрос, кнопка неактивна

  // Проверка email: возвращает текст ошибки или "", если всё хорошо
  function checkEmail(value: string) {
    const v = value.trim();
    if (!v) return t("Enter your email", "Введите email", "Электрондук почтаңызды жазыңыз");
    if (!v.includes("@")) return t("Email must contain @, for example name@mail.com", "В email должен быть символ @, например name@mail.com", "Email'де @ белгиси болушу керек, мисалы name@mail.com");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return t("Add a domain after @, for example mail.com", "После @ укажите домен, например mail.com", "@ белгисинен кийин домен жазыңыз, мисалы mail.com");
    return "";
  }

  async function submit(event: FormEvent) {
    event.preventDefault(); // не даём браузеру перезагрузить страницу
    const found = {
      name: name.trim() ? "" : t("Enter your name", "Введите имя", "Атыңызды жазыңыз"),
      email: checkEmail(email),
      password: password.length >= 6 ? "" : t("Password must be at least 6 characters", "Пароль должен содержать не менее 6 символов", "Сырсөз кеминде 6 белгиден турушу керек"),
    };
    setErrors(found);
    if (found.name || found.email || found.password) return; // есть ошибки: не отправляем
    setError("");
    setSubmitting(true);
    try {
      await onSubmit(name.trim(), email.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error"); // текст ошибки от сервера
      setSubmitting(false);
    }
  }

  return (
    <main className="auth page-enter">
      <div className="auth-toolbar"><button className="circle-button" onClick={onBack} aria-label={t("Go back", "Назад", "Артка")}><Icon name="back" /></button><LanguageSwitcher /></div>
      <div className="auth-bloom"><span><Icon name="leaf" size={32} /></span></div>
      <p className="eyebrow">{t("Your eco journey starts here", "Ваш экопуть начинается здесь", "Эко жолуңуз ушул жерден башталат")}</p>
      <h1>{t("Join the Green Movement", "Присоединяйтесь к зелёному движению", "Жашыл кыймылга кошулуңуз")}</h1>
      <p className="auth-intro">{t("Create your account and make Bishkek a little greener, one quest at a time.", "Создайте аккаунт и делайте Бишкек зеленее с каждым заданием.", "Аккаунт түзүп, ар бир тапшырма менен Бишкекти жашыл кылыңыз.")}</p>
      <form onSubmit={submit} noValidate>
        <label>{t("Full name", "Имя и фамилия", "Аты-жөнү")}<input value={name} maxLength={30} aria-invalid={!!errors.name} onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: "" })); }} placeholder={t("e.g. Aisuluu S.", "например, Айсулуу С.", "мисалы, Айсулуу С.")} autoComplete="name" />{errors.name && <p className="form-error">{errors.name}</p>}</label>
        <label>{t("Email address", "Электронная почта", "Электрондук почта")}<div className="input-wrap"><Icon name="mail" size={19} /><input value={email} aria-invalid={!!errors.email} onChange={(e) => { setEmail(e.target.value); setErrors((x) => ({ ...x, email: "" })); }} placeholder="you@university.edu" type="email" autoComplete="email" /></div>{errors.email && <p className="form-error">{errors.email}</p>}</label>
        <label>{t("Password", "Пароль", "Сырсөз")}<div className="input-wrap"><Icon name="lock" size={19} /><input value={password} aria-invalid={!!errors.password} onChange={(e) => { setPassword(e.target.value); setErrors((x) => ({ ...x, password: "" })); }} placeholder={t("At least 6 characters", "Не менее 6 символов", "Кеминде 6 белги")} type="password" autoComplete="new-password" /></div>{errors.password && <p className="form-error">{errors.password}</p>}</label>
        {error && <p className="form-error">{error}</p>}
        <button className="primary-button" type="submit" disabled={submitting}>{t("Create Account", "Создать аккаунт", "Аккаунт түзүү")} <Icon name="arrow" size={19} /></button>
      </form>
      <p className="auth-switch">{t("Already have an account?", "Уже есть аккаунт?", "Аккаунтуңуз барбы?")} <button onClick={() => { setName("Aisuluu"); setEmail("aisuluu@university.edu"); }}>{t("Log in", "Войти", "Кирүү")}</button></p>
      <p className="terms">{t("By continuing, you agree to our Terms & Privacy Policy.", "Продолжая, вы соглашаетесь с Условиями и Политикой конфиденциальности.", "Улантуу менен Шарттарга жана Купуялык саясатына макул болосуз.")}</p>
    </main>
  );
}
