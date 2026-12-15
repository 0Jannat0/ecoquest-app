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
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false); // пока идёт запрос, кнопка неактивна

  async function submit(event: FormEvent) {
    event.preventDefault(); // не даём браузеру перезагрузить страницу
    if (!name.trim() || !email.includes("@") || password.length < 6) {
      setError(t("Please complete all fields. Password must be at least 6 characters.", "Заполните все поля. Пароль должен содержать не менее 6 символов.", "Бардык талааларды толтуруңуз. Сырсөз кеминде 6 белгиден турушу керек."));
      return;
    }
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
        <label>{t("Full name", "Имя и фамилия", "Аты-жөнү")}<input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("e.g. Aisuluu S.", "например, Айсулуу С.", "мисалы, Айсулуу С.")} autoComplete="name" /></label>
        <label>{t("Email address", "Электронная почта", "Электрондук почта")}<div className="input-wrap"><Icon name="mail" size={19} /><input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@university.edu" type="email" autoComplete="email" /></div></label>
        <label>{t("Password", "Пароль", "Сырсөз")}<div className="input-wrap"><Icon name="lock" size={19} /><input value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("At least 6 characters", "Не менее 6 символов", "Кеминде 6 белги")} type="password" autoComplete="new-password" /></div></label>
        {error && <p className="form-error">{error}</p>}
        <button className="primary-button" type="submit" disabled={submitting}>{t("Create Account", "Создать аккаунт", "Аккаунт түзүү")} <Icon name="arrow" size={19} /></button>
      </form>
      <p className="auth-switch">{t("Already have an account?", "Уже есть аккаунт?", "Аккаунтуңуз барбы?")} <button onClick={() => { setName("Aisuluu"); setEmail("aisuluu@university.edu"); }}>{t("Log in", "Войти", "Кирүү")}</button></p>
      <p className="terms">{t("By continuing, you agree to our Terms & Privacy Policy.", "Продолжая, вы соглашаетесь с Условиями и Политикой конфиденциальности.", "Улантуу менен Шарттарга жана Купуялык саясатына макул болосуз.")}</p>
    </main>
  );
}
