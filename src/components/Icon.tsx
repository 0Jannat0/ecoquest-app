// Все иконки приложения в одном компоненте: <Icon name="leaf" size={20} />
// Иконки нарисованы SVG-путями, поэтому не нужны картинки и они красятся через color.

import type { ReactNode } from "react";
import type { IconName } from "../types";

export function Icon({ name, size = 22, stroke = 1.8 }: { name: IconName; size?: number; stroke?: number }) {
  const paths: Partial<Record<IconName, ReactNode>> = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
    leaf: <><path d="M20 4C11 4 5 8 5 15c0 3 2 5 5 5 7 0 10-8 10-16Z" /><path d="M4 21c2-5 6-8 12-11" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21c.7-4.2 3.2-6.5 7.5-6.5s6.8 2.3 7.5 6.5" /></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
    back: <><path d="m15 18-6-6 6-6" /></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>,
    spark: <><path d="m12 2 1.3 5.2L18 9l-4.7 1.8L12 16l-1.3-5.2L6 9l4.7-1.8L12 2Z" /><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z" /></>,
    walk: <><circle cx="13" cy="4" r="2" /><path d="m10 22 2-7-3-3 2-4 4 3 3 1M12 15l4 3 1 4M9 12l-3 3" /></>,
    trash: <><path d="M4 7h16M9 3h6l1 4M6 7l1 14h10l1-14M10 11v6M14 11v6" /></>,
    bottle: <><path d="M9 3h6v4l2 3v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9l2-3V3ZM9 6h6M7 13h10" /></>,
    plant: <><path d="M12 22V10M12 14c-5 0-7-3-7-7 5 0 7 3 7 7ZM12 11c0-5 3-7 7-7 0 5-2 7-7 7ZM7 22h10" /></>,
    bag: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    ticket: <><path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4V6Z" /><path d="M12 8v2M12 14v2" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    settings: <><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></>, logout: <><path d="M10 5H5v14h5M14 8l4 4-4 4M8 12h10" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    cup: <><path d="M6 8h11l-1 11H8L6 8ZM17 10h2a2 2 0 0 1 0 4h-2M9 4c0 2 2 2 2 4M13 4c0 2 2 2 2 4" /></>,
    beauty: <><path d="M9 3h6v5l2 3v10H7V11l2-3V3ZM9 7h6M7 13h10" /></>,
    gift: <><rect x="3" y="9" width="18" height="12" rx="2" /><path d="M12 9v12M3 13h18M12 9H8a2.5 2.5 0 1 1 4-2M12 9h4a2.5 2.5 0 1 0-4-2" /></>,
    cake: <><path d="M5 11h14v10H5V11ZM4 15h16M8 11V8M12 11V7M16 11V8" /><path d="M8 8c-1-1 0-2 0-2s1 1 0 2ZM12 7c-1-1 0-2 0-2s1 1 0 2ZM16 8c-1-1 0-2 0-2s1 1 0 2Z" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
