// Полоска прогресса до следующего уровня.
// Пока считается по формуле дизайнера от баллов; позже процент придёт с бэкенда.

export function Progress({ points }: { points: number }) {
  const progress = Math.min(100, 42 + Math.max(0, points - 850) / 6);
  return (
    <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
  );
}
