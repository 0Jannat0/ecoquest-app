// Экран 1: приветствие с кнопкой «Начать».

import { Icon } from "../components/Icon";
import { Logo } from "../components/Logo";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { useI18n } from "../i18n/I18nContext";

export function Onboarding({ onNext }: { onNext: () => void }) {
  const { t } = useI18n();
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
        <button className="primary-button" onClick={onNext}>{t("Get Started", "Начать", "Баштоо")} <Icon name="arrow" size={19} /></button>
        <div className="pager"><i className="active" /><i /><i /></div>
      </div>
    </main>
  );
}
