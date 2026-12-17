
// Экран 1: приветствие + два экрана «Как это работает» (мини-инструкция для новичков).

import { useState } from "react";
import { Icon } from "../components/Icon";
import { Logo } from "../components/Logo";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { useI18n } from "../i18n/I18nContext";

export function Onboarding({ onNext }: { onNext: () => void }) {
  const { t } = useI18n();
  const [step, setStep] = useState(0); // 0 = приветствие, 1 и 2 = «как это работает»

  const how = [
    {
      image: "/onboarding-quests.png",
      imageAlt: t("People completing eco quests", "Выполнение экологических заданий", "Эко-тапшырмаларды аткаруу"),
      title: t("Do small eco quests", "Выполняйте задания", "Эко-тапшырмаларды аткарыңыз"),
      text: t("Pick a quest: skip a plastic bag, walk instead of driving, plant something. Mark it done and get Eco Points.", "Выберите задание: откажитесь от пакета, пройдитесь пешком, посадите растение. Отметьте выполнение и получите эко-баллы.", "Тапшырма тандаңыз: желим баштыктан баш тартыңыз, жөө басыңыз, өсүмдүк отургузуңуз. Аткарылганын белгилеп, эко-упай алыңыз."),
    },
    {
      image: "/onboarding-rewards.png",
      imageAlt: t("Eco rewards", "Экологические награды", "Эко-сыйлыктар"),
      title: t("Get real rewards", "Получайте награды", "Сыйлыктарды алыңыз"),
      text: t("Exchange Eco Points for discounts from local partners and show the coupon QR code in the shop.", "Обменивайте эко-баллы на скидки местных партнёров и показывайте QR-код купона в магазине.", "Эко-упайларды жергиликтүү өнөктөштөрдүн арзандатууларына алмаштырып, дүкөндө купондун QR-кодун көрсөтүңүз."),
    },
  ];

  function next() {
    if (step < 2) setStep(step + 1);
    else onNext();
  }

  const pager = <div className="pager">{[0, 1, 2].map((i) => <i key={i} className={i === step ? "active" : ""} />)}</div>;
  const skip = step < 2 && <button type="button" className="skip-link" onClick={onNext}>{t("Skip", "Пропустить", "Өткөрүп жиберүү")}</button>;
  const nextButton = <button className="primary-button" onClick={next}>{step < 2 ? t("Next", "Далее", "Кийинки") : t("Get Started", "Начать", "Баштоо")} <Icon name="arrow" size={19} /></button>;

  // Шаги 2 и 3: «Как это работает»
  if (step > 0) {
    const slide = how[step - 1];
    return (
      <main className="onboarding page-enter" key={step}>
        <div className="onboarding-top">
          <Logo />
          <LanguageSwitcher />
        </div>
        <div className="hero-image how-card">
          <img src={slide.image} alt={slide.imageAlt} />
        </div>
        <div className="onboarding-copy">
          <p className="eyebrow">{t("How it works", "Как это работает", "Бул кантип иштейт")} · {step}/2</p>
          <h1>{slide.title}</h1>
          <p>{slide.text}</p>
          {nextButton}
          {skip}
          {pager}
        </div>
      </main>
    );
  }

  // Шаг 1: приветствие
  return (
    <main className="onboarding page-enter">
      <div className="onboarding-top">
        <Logo />
        <LanguageSwitcher />
      </div>
      <div className="hero-image">
        <img src="/ecoquest-hero.png" alt={t("A student cycling through green Bishkek", "Студент едет на велосипеде по зелёному Бишкеку", "Студент жашыл Бишкекте велосипед тээп баратат")} />
        <div className="impact-float"><span><Icon name="leaf" size={17} /></span><div><b>{t("1 action", "1 действие", "1 аракет")}</b><small>{t("makes an impact", "меняет мир", "өзгөрүү жаратат")}</small></div></div>
      </div>
      <div className="onboarding-copy">
        <p className="eyebrow">{t("Small steps. Real change.", "Маленькие шаги. Большие перемены.", "Кичине кадамдар. Чыныгы өзгөрүү.")}</p>
        <h1>{t("Make Every Action Count.", "Каждое действие важно.", "Ар бир аракет маанилүү.")}</h1>
        <p>{t("Turn everyday eco-friendly choices into points, rewards, and a greener Bishkek.", "Превращайте экологичные привычки в баллы, награды и более зелёный Бишкек.", "Экологиялык адаттарды упайларга, сыйлыктарга жана жашыл Бишкекке айландырыңыз.")}</p>
        {nextButton}
        {skip}
        {pager}
      </div>
    </main>
  );
}
