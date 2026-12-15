import { Icon } from "./Icon";

// Если передать onClick, логотип становится кнопкой (например, возврат на главную).
export function Logo({ compact = false, onClick }: { compact?: boolean; onClick?: () => void }) {
  const className = `logo ${compact ? "logo-compact" : ""}`;
  const content = (
    <>
      <span className="logo-mark"><Icon name="leaf" size={compact ? 20 : 25} /></span>
      <span>EcoQuest</span>
    </>
  );
  if (onClick) {
    return <button type="button" className={`${className} logo-button`} onClick={onClick} aria-label="EcoQuest">{content}</button>;
  }
  return <div className={className}>{content}</div>;
}