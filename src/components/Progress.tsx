// Полоска прогресса до следующего уровня. percent: от 0 до 100.

export function Progress({ percent }: { percent: number }) {
  return (
    <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>
  );
}