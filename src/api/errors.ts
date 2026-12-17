// Понятный текст ошибки по коду ответа сервера (на трёх языках).
import { ApiError } from "./client";

type T = (en: string, ru: string, ky: string) => string;

export function errorText(error: unknown, t: T): string {
  if (!(error instanceof ApiError)) return error instanceof Error ? error.message : "";
  const { status, path } = error;
  if (status === 0) return t("Can't reach the server. Check that the backend is running.", "Нет связи с сервером. Проверьте, что бэкенд запущен.", "Сервер менен байланыш жок. Бэкенд иштеп жатканын текшериңиз.");
  if (status === 401) {
    return path.startsWith("/api/auth/login")
      ? t("Wrong email or password", "Неверная почта или пароль", "Почта же сырсөз туура эмес")
      : t("Your session has expired. Please log in again.", "Сессия истекла. Войдите снова.", "Сессиянын мөөнөтү бүттү. Кайра кириңиз.");
  }
  if (status === 403) return t("You don't have permission for this action.", "Недостаточно прав для этого действия.", "Бул аракет үчүн укук жетишсиз.");
  if (status === 404) return path.startsWith("/api/redemptions/verify") ? t("Coupon not found. Check the code.", "Купон не найден. Проверьте код.", "Купон табылган жок. Кодду текшериңиз.") : t("Not found.", "Не найдено.", "Табылган жок.");
  if (status === 409) {
    if (path.startsWith("/api/auth/register")) return t("This email is already registered", "Эта почта уже зарегистрирована", "Бул почта катталган");
    if (path.includes("/complete")) return t("You have already submitted this quest.", "Вы уже отправляли это задание.", "Бул тапшырманы мурун жөнөткөнсүз.");
    if (path.startsWith("/api/redemptions/verify")) return t("This coupon has already been used.", "Этот купон уже использован.", "Бул купон мурун колдонулган.");
    if (path.startsWith("/api/redemptions")) return t("Not enough points, or the reward is out of stock.", "Не хватает баллов или награда закончилась.", "Упай жетишсиз же сыйлык бүттү.");
    return t("This action conflicts with the current state.", "Действие невозможно в текущем состоянии.", "Бул аракетти азыр аткарууга болбойт.");
  }
  if (status === 410) return t("This QR code has expired.", "Срок действия QR-кода истёк.", "QR коддун мөөнөтү бүттү.");
  if (status === 400) {
    if (path.includes("/complete")) return t("Check the link: it must start with https://", "Проверьте ссылку: она должна начинаться с https://", "Шилтемени текшериңиз: https:// менен башталышы керек");
    return t("Please check the entered data.", "Проверьте введённые данные.", "Киргизилген маалыматты текшериңиз.");
  }
  return t("Server error. Please try again later.", "Ошибка сервера. Попробуйте позже.", "Сервер катасы. Кийинчерээк кайталаңыз.");
}
