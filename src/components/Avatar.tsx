// Круг с инициалами пользователя (из имени берём первые буквы слов).

export function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "AS";
  return <div className={`avatar ${large ? "avatar-large" : ""}`}><span>{initials}</span><i /></div>;
}
