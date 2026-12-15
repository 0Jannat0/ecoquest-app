// Круг с инициалами пользователя

export function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "AS";
  return <div className={`avatar ${large ? "avatar-large" : ""}`}><span>{initials}</span><i /></div>;
}
