// Проверка email и телефона. Возвращает текст ошибки на нужном языке или "" если всё хорошо.
// Используется в регистрации пользователя и в регистрации партнёра.

type T = (en: string, ru: string, ky: string) => string;

// Популярные почтовые сервисы. Если адрес похож на один из них, но с опечаткой
// (gmail.co, gmial.com, mail.ry), подсказываем правильный вариант.
const KNOWN_DOMAINS = [
  "gmail.com", "outlook.com", "hotmail.com", "yahoo.com", "icloud.com", "live.com",
  "protonmail.com", "yandex.ru", "yandex.com", "mail.ru", "inbox.ru", "list.ru", "bk.ru", "ya.ru",
];

// Сколько правок (вставка, удаление, замена или перестановка соседних букв) отделяет слова
function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

function suggestDomain(domain: string) {
  if (KNOWN_DOMAINS.includes(domain)) return "";
  if (domain.split(".")[0] === "gmail") return "gmail.com"; // gmail.co, gmail.ru, gmail.kg...
  // Для коротких доменов допускаем 1 опечатку, для длинных - 2
  return KNOWN_DOMAINS.find((known) => distance(domain, known) <= (known.length < 9 ? 1 : 2)) ?? "";
}

export function checkEmail(value: string, t: T) {
  const v = value.trim();
  if (!v) return t("Enter your email", "Введите email", "Электрондук почтаңызды жазыңыз");
  if (!v.includes("@")) return t("Email must contain @, for example name@mail.com", "В email должен быть символ @, например name@mail.com", "Email'де @ белгиси болушу керек, мисалы name@mail.com");
  if (/[^\x00-\x7F]/.test(v)) return t("Use Latin letters only, no Cyrillic", "Используйте только латинские буквы, без кириллицы", "Латын тамгаларын гана колдонуңуз, кириллицасыз");
  const at = v.lastIndexOf("@");
  const local = v.slice(0, at);
  const domain = v.slice(at + 1).toLowerCase();
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9])?$/.test(local) || local.includes(".."))
    return t("The part before @ has invalid characters", "Часть до @ содержит недопустимые символы", "@ белгисинин алдындагы бөлүктө жараксыз белгилер бар");
  if (!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(domain) || v.length > 254)
    return t("Add a domain after @, for example mail.com", "После @ укажите домен, например mail.com", "@ белгисинен кийин домен жазыңыз, мисалы mail.com");
  const fix = suggestDomain(domain);
  if (fix) return t(`Check the domain. Did you mean @${fix}?`, `Проверьте домен. Возможно, вы имели в виду @${fix}?`, `Доменди текшериңиз. Балким @${fix} дегенди каалагандырсыз?`);
  // У Gmail адрес короче 6 знаков не бывает
  if (domain === "gmail.com" && local.split("+")[0].replace(/\./g, "").length < 6)
    return t("A Gmail address has at least 6 characters before @", "В адресе Gmail до @ не меньше 6 символов", "Gmail дарегинде @ белгисине чейин кеминде 6 белги болот");
  return "";
}

// Телефон Кыргызстана: +996 700 123 456 или 0700 123 456
export function checkPhone(value: string, t: T) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return t("Enter a phone number", "Введите номер телефона", "Телефон номерин жазыңыз");
  if (!/^(996\d{9}|0\d{9})$/.test(digits)) return t("Use the format +996 700 123 456", "Укажите номер в формате +996 700 123 456", "Номерди +996 700 123 456 форматында жазыңыз");
  return "";
}
