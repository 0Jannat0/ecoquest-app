// Всплывающее уведомление сверху экрана.
// Показывается через popover, чтобы быть поверх открытых окон (шторок): иначе сообщение
// про запись на мероприятие или одобрение партнёра пряталось бы под окном.

import { useEffect, useRef } from "react";
import type { IconName } from "../types";
import { Icon } from "./Icon";

export type ToastData = { title: string; message: string; kind?: "error"; icon?: IconName };

export function Toast({ toast }: { toast: ToastData }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && typeof el.showPopover === "function") el.showPopover();
  }, []);
  const error = toast.kind === "error";
  return (
    <div ref={ref} popover="manual" role={error ? "alert" : "status"} className={`toast ${error ? "toast-error" : ""}`} style={{ inset: "18px auto auto 50%", margin: 0, overflow: "visible" }}>
      <span><Icon name={toast.icon ?? (error ? "lock" : "check")} size={20} /></span>
      <div><b>{toast.title}</b><p>{toast.message}</p></div>
    </div>
  );
}
