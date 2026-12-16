// Нижняя «шторка» из макета Figma: заголовок слева, круглая кнопка «×» справа.
// Используется для окон «О мероприятии», «Добавить мероприятие» и «Ваш купон».
// Внутри нативный <dialog>: сам ловит фокус и закрывается по Esc.

import { useEffect, useId, useRef, type ReactNode } from "react";
import { useI18n } from "../i18n/I18nContext";

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { t } = useI18n();
  useEffect(() => {
    const dialog = ref.current;
    const original = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => { dialog?.close(); document.body.style.overflow = original; };
  }, []);
  return <dialog ref={ref} aria-labelledby={id} onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    className="fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[92dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[26px] bg-[var(--warm)] p-0 text-[var(--forest)] shadow-xl backdrop:bg-[rgba(13,37,31,.55)] sm:inset-y-0 sm:my-auto sm:rounded-[26px]">
    <div className="p-5">
      <header className="mb-4 flex items-center justify-between gap-3"><h2 id={id} className="text-xl font-extrabold">{title}</h2><button autoFocus className="circle-button !h-11 !w-11 shrink-0" aria-label={t("Close", "Закрыть", "Жабуу")} onClick={onClose}><span aria-hidden="true" className="text-2xl">×</span></button></header>
      {children}
    </div>
  </dialog>;
}
