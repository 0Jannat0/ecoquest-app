// QR-код купона.
// СЕЙЧАС: QR кодирует обычный текстовый код купона (ECO-HIT-172), его можно сканировать,
// но это заглушка для MVP.
// ПОТОМ: когда договоримся с партнёрами, бэкенд будет выдавать настоящий одноразовый
// токен, а здесь поменяется только то, что передаём в value. Сам компонент останется.

import { QRCodeSVG } from "qrcode.react";

export function QrCode({ value, size = 180 }: { value: string; size?: number }) {
  return (
    <div style={{ background: "#fff", padding: 12, borderRadius: 16, border: "1px solid var(--line)" }}>
      <QRCodeSVG value={value} size={size} fgColor="#173f35" bgColor="#ffffff" level="M" />
    </div>
  );
}
