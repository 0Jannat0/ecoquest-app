import { Icon } from "./Icon";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`logo ${compact ? "logo-compact" : ""}`}>
      <span className="logo-mark"><Icon name="leaf" size={compact ? 20 : 25} /></span>
      <span>EcoQuest</span>
    </div>
  );
}
