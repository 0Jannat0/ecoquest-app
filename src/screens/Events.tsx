import { useState, type FormEvent, type ReactNode } from "react";
import { Icon } from "../components/Icon";
import { QrCode } from "../components/QrCode";
import { Sheet } from "../components/Sheet";
import { checkEmail, checkPhone } from "../utils/validation";
import { useI18n } from "../i18n/I18nContext";

type Copy = [string, string, string];
export type EcoEvent = {
  id: number; category: number; title: Copy; description: Copy; location: Copy; organizer: Copy; starts: number;
  registered: number; capacity: number; cover: string; terms?: string; bonus: number; joined: string[]; attended: string[];
  contact?: string; // контакты организатора (телефон, email)
};
// Организация-партнёр. status: заявка на рассмотрении / одобрена / отклонена (в демо решает кнопка)
export type Partner = { org: string; person: string; email: string; phone: string; status: "pending" | "approved" | "rejected" };

const eventCategories: Copy[] = [
  ["Tree planting", "Посадка деревьев", "Бак отургузуу"],
  ["Community cleanup", "Уборка города", "Шаарды тазалоо"],
  ["Recycling", "Переработка", "Кайра иштетүү"],
  ["Volunteering", "Волонтёрство", "Ыктыярчылык"],
];
const rows = [
  { title: ["A greener Ata-Türk Park", "Зелёный день в парке Ататюрк", "Ататүрк паркындагы жашыл күн"], location: ["Ata-Türk Park, main entrance", "Парк Ататюрк, главный вход", "Ататүрк паркы, башкы кире бериш"], description: ["Help plant young trees along the park paths. Saplings, gloves and tools are provided.", "Посадим молодые деревья вдоль аллей парка. Саженцы, перчатки и инструменты предоставим.", "Парктын жолдоруна көчөт отургузабыз. Көчөт, кол кап жана шайман берилет."], organizer: ["EcoQuest Campus Club", "Студенческий клуб EcoQuest", "EcoQuest студенттик клубу"], registered: 24, capacity: 40 },
  { title: ["Clean paths at Oak Park", "Чистые аллеи Дубового парка", "Эмен багынын таза аллеялары"], location: ["Oak Park, Kurmanjan Datka monument", "Дубовый парк, памятник Курманжан Датке", "Эмен багы, Курманжан Датканын эстелиги"], description: ["Join a litter pick along the park paths. Meet by the monument to collect gloves and bags.", "Соберём мусор на аллеях парка. Получить перчатки и мешки можно у памятника.", "Парктын аллеяларындагы таштандыны чогултабыз. Кол кап менен баштык эстеликтин жанында берилет."], organizer: ["Clean Bishkek volunteers", "Волонтёры «Чистый Бишкек»", "«Таза Бишкек» ыктыярчылары"], registered: 18, capacity: 30 },
  { title: ["Recycling drop-off day", "День сбора вторсырья", "Кайра иштетүүгө чогултуу күнү"], location: ["Bishkek, Ala-Too Square", "Бишкек, площадь Ала-Тоо", "Бишкек, Ала-Тоо аянты"], description: ["Bring clean paper and plastic bottles. Volunteers will help you sort them for recycling.", "Приносите чистую бумагу и пластиковые бутылки. Волонтёры помогут их отсортировать.", "Таза кагаз жана желим бөтөлкөлөрдү алып келиңиз. Ыктыярчылар сорттоого жардам берет."], organizer: ["Campus Recycling Team", "Команда «ЭкоКампус»", "«ЭкоКампус» тобу"], registered: 32, capacity: 60 },
  { title: ["Morning in the community garden", "Утро в общественном саду", "Коомдук бакчадагы таң"], location: ["Bishkek Botanical Garden", "Ботанический сад Бишкека", "Бишкектин ботаникалык багы"], description: ["Water seedlings and prepare garden beds with other volunteers. No experience needed.", "Польём рассаду и подготовим грядки вместе с волонтёрами. Опыт не нужен.", "Ыктыярчылар менен көчөттөрдү сугарып, жерди даярдайбыз. Тажрыйба талап кылынбайт."], organizer: ["Garden volunteers", "Волонтёры сада", "Бакчанын ыктыярчылары"], registered: 11, capacity: 20 },
] satisfies Pick<EcoEvent, "title" | "location" | "description" | "organizer" | "registered" | "capacity">[];

const day = (n: number) => new Date(Date.now() + n * 86_400_000 + 6 * 3_600_000).toISOString().slice(0, 10);

export const sampleEvents: EcoEvent[] = rows.map((r, i) => ({ ...r, id: i, category: i, starts: Date.parse(`${day(3 + i * 4)}T${i === 2 ? 14 : 10}:00+06:00`), cover: `/eco-event-${i}.webp`, bonus: [100, 80, 60, 50][i], joined: [], attended: [] }));

const panel = "rounded-[20px] border border-[var(--line)] bg-white shadow-[0_8px_20px_rgba(23,63,53,.06)]";
const labelStyle = "rounded-full bg-[var(--pale)] px-3 py-1 text-xs font-bold text-[var(--forest)]";
const fieldStyle = "min-h-11 w-full min-w-0 rounded-[14px] border border-[var(--line)] bg-white px-3 py-2 text-sm";

function EventCover({ cover, category }: { cover: string; category: number }) {
  const [failed, setFailed] = useState(false);
  return <div className="relative grid h-44 place-items-center overflow-hidden bg-[var(--pale)] text-[var(--green)]">
    {cover && !failed ? <img src={cover} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={() => setFailed(true)} /> : <Icon name={(["plant", "trash", "bottle", "leaf"] as const)[category]} size={52} />}
  </div>;
}

function EventInfo({ event, user }: { event: EcoEvent; user: string }) {
  const { language, t } = useI18n();
  const count = event.registered;
  const participantLabel = t("Registered", "Записались", "Катталгандар");
  const date = new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bishkek" }).format(event.starts);
  return <div className="grid gap-3 break-words text-sm">
    <div className="flex flex-wrap gap-2"><span className={labelStyle}>{t(...eventCategories[event.category])}</span>{event.joined.includes(user) && <span className={labelStyle}>{t("Joined", "Вы записаны", "Сиз катталдыңыз")}</span>}</div>
    <h3 className="text-xl font-extrabold">{t(...event.title)}</h3>
    <dl className="grid gap-2 text-[var(--ink-soft)]">
      <div><dt className="sr-only">{t("Date and time", "Дата и время", "Күнү жана убактысы")}</dt><dd><time dateTime={new Date(event.starts).toISOString()}>{date}</time></dd></div>
      <div><dt className="sr-only">{t("Location", "Место", "Жайгашкан жери")}</dt><dd>{t(...event.location)}</dd></div>
      <div><dt className="inline font-bold">{t("Organizer", "Организатор", "Уюштуруучу")}: </dt><dd className="inline">{t(...event.organizer)}</dd></div>
      {event.contact && <div><dt className="inline font-bold">{t("Contacts", "Контакты", "Байланыш")}: </dt><dd className="inline">{event.contact}</dd></div>}
    </dl>
    <p className="leading-relaxed text-[var(--ink-soft)]">{t(...event.description)}</p>
    <div>
      <div className="mb-1.5 flex justify-between gap-2 font-bold"><span>{participantLabel}</span><span>{count} / {event.capacity}</span></div>
      <div role="progressbar" aria-label={participantLabel} aria-valuenow={count} aria-valuemin={0} aria-valuemax={event.capacity} className="h-2 overflow-hidden rounded-full bg-[var(--pale)]"><div className="h-full rounded-full bg-[var(--green)] transition-[width]" style={{ width: `${count / event.capacity * 100}%` }} /></div>
    </div>
  </div>;
}

type Props = {
  user: string; events: EcoEvent[]; partner?: Partner;
  onPartner: (p: Partner) => void; onCreate: (e: EcoEvent) => void;
  onJoin: (id: number) => void; onLeave: (id: number) => void; onAttend: (event: EcoEvent) => void;
  onNotice: (title: string, message: string) => void; // всплывающее уведомление
};

const errorStyle = "text-xs font-normal text-[#85483f]";

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <label className="grid gap-1">{label}{children}{error && <span role="alert" className={errorStyle}>{error}</span>}</label>;
}

export function Events({ user, events, partner, onPartner, onCreate, onJoin, onLeave, onAttend, onNotice }: Props) {
  const { t } = useI18n();
  const [cover, setCover] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [form, setForm] = useState<"partner" | "event" | null>(null); // какая форма открыта
  const [errors, setErrors] = useState<Record<string, string>>({});
  const open = events.find((e) => e.id === openId);
  const joined = open?.joined.includes(user);
  const attended = open?.attended.includes(user);
  const full = open && open.registered >= open.capacity;
  const status = partner?.status;

  // Кнопка над списком: что она делает, зависит от статуса партнёра
  function startForm() {
    setErrors({});
    if (!partner || status === "rejected") setForm("partner");
    else if (status === "approved") setForm("event");
  }
  const buttonLabel = !partner ? t("Become a partner", "Стать партнёром", "Өнөктөш болуу")
    : status === "pending" ? t("Application under review", "Заявка на рассмотрении", "Арыз каралууда")
    : status === "rejected" ? t("Apply again", "Подать заявку заново", "Арызды кайра берүү")
    : t("Add event", "Добавить мероприятие", "Иш-чара кошуу");

  // Регистрация организации-партнёра
  function submitPartner(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const found = {
      org: v.org.trim() ? "" : t("Enter the organization name", "Введите название организации", "Уюмдун атын жазыңыз"),
      person: v.person.trim() ? "" : t("Enter the contact person's name", "Введите имя контактного лица", "Байланыш адамынын атын жазыңыз"),
      email: checkEmail(v.email, t),
      phone: checkPhone(v.phone, t),
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    onPartner({ org: v.org.trim(), person: v.person.trim(), email: v.email.trim(), phone: v.phone.trim(), status: "pending" });
    setForm(null);
    onNotice(t("Application sent!", "Заявка отправлена!", "Арыз жөнөтүлдү!"), t("The EcoQuest team will review it. You can add events once it is approved.", "Команда EcoQuest её рассмотрит. После одобрения вы сможете добавлять мероприятия.", "EcoQuest командасы аны карайт. Макулдангандан кийин иш-чара кошо аласыз."));
  }

  // Демо: решение команды EcoQuest по заявке
  function decide(next: "approved" | "rejected") {
    if (!partner) return;
    onPartner({ ...partner, status: next });
    if (next === "approved") onNotice(t("Partner approved!", "Партнёр одобрен!", "Өнөктөш макулдашылды!"), t("Now you can publish eco events. Residents will see them on the Home screen.", "Теперь вы можете публиковать экомероприятия. Жители увидят их на главном экране.", "Эми экологиялык иш-чараларды жарыялай аласыз. Жашоочулар аларды башкы экрандан көрөт."));
    else onNotice(t("Application declined", "Заявка отклонена", "Арыз четке кагылды"), t("Check your organization details and apply again.", "Проверьте данные организации и подайте заявку заново.", "Уюмдун маалыматын текшерип, арызды кайра бериңиз."));
  }

  // Создание мероприятия
  function submitEvent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!partner || status !== "approved") return;
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const starts = Date.parse(`${v.date}T${v.time}:00+06:00`);
    if (!v.title.trim() || !v.place.trim() || v.description.trim().length < 8) return setErrors({ form: t("Fill in all required fields.", "Заполните все обязательные поля.", "Милдеттүү талаалардын баарын толтуруңуз.") });
    if (!Number.isFinite(starts) || starts <= Date.now()) return setErrors({ form: t("Choose a future date and time in Bishkek.", "Укажите будущую дату и время по Бишкеку.", "Бишкек убактысы боюнча келечектеги күндү жана убакытты тандаңыз.") });
    const copy = (x: string): Copy => [x, x, x];
    onCreate({ id: Date.now(), title: copy(v.title.trim()), location: copy(v.place.trim()), description: copy(v.description.trim()), organizer: copy(partner.org), contact: `${partner.phone} · ${partner.email}`, category: Number(v.category), starts, terms: v.terms.trim(), capacity: Number(v.capacity), bonus: Number(v.bonus), registered: 0, cover, joined: [], attended: [] });
    setCover("");
    setErrors({});
    setForm(null);
    onNotice(t("Event published!", "Мероприятие опубликовано!", "Иш-чара жарыяланды!"), t("It is now in the events list on the Home screen.", "Оно появилось в списке мероприятий на главном экране.", "Ал башкы экрандагы иш-чаралар тизмесинде."));
  }

  const statusText = {
    pending: t("The EcoQuest team is reviewing your application. You can't publish events until it is approved.", "Команда EcoQuest проверяет вашу заявку. Пока она не одобрена, публиковать мероприятия нельзя.", "EcoQuest командасы арызыңызды карап жатат. Макулдашылмайынча иш-чараларды жарыялоого болбойт."),
    approved: t("You can publish events. Residents will see them in this list and can sign up.", "Вы можете публиковать мероприятия. Жители увидят их в этом списке и смогут записаться.", "Сиз иш-чараларды жарыялай аласыз. Жашоочулар аларды ушул тизмеден көрүп, катталышат."),
    rejected: t("Unfortunately, the application was declined. Check the details and apply again.", "К сожалению, заявка отклонена. Проверьте данные и подайте её заново.", "Тилекке каршы, арыз четке кагылды. Маалыматты текшерип, кайра бериңиз."),
  };
  const statusLabel = {
    pending: t("Under review", "На рассмотрении", "Каралууда"),
    approved: t("Partner approved", "Партнёр одобрен", "Өнөктөш макулдашылды"),
    rejected: t("Declined", "Отклонена", "Четке кагылды"),
  };

  return (
    <section className="mt-7">
      <h2 className="text-[19px] font-extrabold">{t("Environmental events", "Экологические мероприятия", "Экологиялык иш-чаралар")}</h2>
      <p className="mt-1 text-sm text-[var(--ink-soft)]">{t("Upcoming in Bishkek · Sample events", "Скоро в Бишкеке · Примеры мероприятий", "Бишкекте жакында · Иш-чаралардын үлгүлөрү")}</p>

      {partner && status && (
        <div className={`${panel} mt-3 grid gap-2 p-4 text-sm`} aria-live="polite">
          <div className="flex flex-wrap items-center gap-2"><span className={labelStyle}>{statusLabel[status]}</span><b className="break-words">{partner.org}</b></div>
          <p className="leading-relaxed text-[var(--ink-soft)]">{statusText[status]}</p>
          {status === "pending" && (
            <div className="grid gap-2">
              <p className="text-xs text-[var(--ink-soft)]">{t("Demo: the team makes this decision. Try both outcomes here.", "Демо: решение принимает команда. Здесь можно проверить оба варианта.", "Демо: чечимди команда кабыл алат. Бул жерден эки вариантты тең сынап көрсөңүз болот.")}</p>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className="primary-button !text-sm" onClick={() => decide("approved")}>{t("Demo: approve", "Демо: одобрить", "Демо: макулдоо")}</button>
                <button type="button" className="secondary-button !mt-0 !text-sm" onClick={() => decide("rejected")}>{t("Demo: decline", "Демо: отклонить", "Демо: четке кагуу")}</button>
              </div>
            </div>
          )}
        </div>
      )}

      <button className="secondary-button !mb-4 !mt-3 !text-sm disabled:cursor-not-allowed disabled:opacity-60" disabled={status === "pending"} onClick={startForm}><span aria-hidden="true" className="text-xl">+</span>{buttonLabel}</button>
      <div className="grid gap-4">
        {events.filter((e) => e.starts > Date.now()).sort((a, b) => a.starts - b.starts).map((e) => (
          <article key={e.id} className={`${panel} overflow-hidden`}>
            <EventCover cover={e.cover} category={e.category} />
            <div className="p-4"><EventInfo event={e} user={user} /><button className="secondary-button !mt-4 !text-sm" onClick={() => setOpenId(e.id)}>{t("View details", "Подробнее", "Толугураак")} <Icon name="arrow" size={17} /></button></div>
          </article>
        ))}
      </div>

      {form === "partner" && (
        <Sheet title={t("Become a partner", "Стать партнёром", "Өнөктөш болуу")} onClose={() => setForm(null)}>
          <p className="mb-4 text-sm leading-relaxed text-[var(--ink-soft)]">{t("Register your organization. After approval you can publish eco events for residents.", "Зарегистрируйте организацию. После одобрения вы сможете публиковать экомероприятия для жителей.", "Уюмуңузду катталыңыз. Макулдангандан кийин жашоочулар үчүн экологиялык иш-чараларды жарыялай аласыз.")}</p>
          <form noValidate onSubmit={submitPartner} className="grid gap-3 text-sm font-semibold">
            <Field label={t("Organization name", "Название организации", "Уюмдун аталышы")} error={errors.org}><input name="org" type="text" maxLength={60} defaultValue={partner?.org} aria-invalid={!!errors.org} autoComplete="organization" className={fieldStyle} /></Field>
            <Field label={t("Contact person", "Контактное лицо", "Байланыш адамы")} error={errors.person}><input name="person" type="text" maxLength={60} defaultValue={partner?.person} aria-invalid={!!errors.person} autoComplete="name" className={fieldStyle} /></Field>
            <Field label={t("Email", "Электронная почта", "Электрондук почта")} error={errors.email}><input name="email" type="email" inputMode="email" defaultValue={partner?.email} aria-invalid={!!errors.email} autoComplete="email" placeholder="name@gmail.com" className={fieldStyle} /></Field>
            <Field label={t("Phone", "Телефон", "Телефон")} error={errors.phone}><input name="phone" type="tel" inputMode="tel" defaultValue={partner?.phone} aria-invalid={!!errors.phone} autoComplete="tel" placeholder="+996 700 123 456" className={fieldStyle} /></Field>
            <button className="primary-button">{t("Send application", "Отправить заявку", "Арыз жөнөтүү")}</button>
          </form>
        </Sheet>
      )}

      {form === "event" && partner && (
        <Sheet title={t("Add event", "Добавить мероприятие", "Иш-чара кошуу")} onClose={() => setForm(null)}>
          <p className="mb-4 text-sm font-normal leading-relaxed text-[var(--ink-soft)]">{t("Your event will appear in the current demo session. Choose the local date and time for Bishkek.", "Мероприятие появится только в текущей демо-сессии. Укажите местные дату и время по Бишкеку.", "Иш-чара учурдагы демо-сеанста гана көрүнөт. Бишкек убактысы боюнча күндү жана убакытты көрсөтүңүз.")}</p>
          <form onSubmit={submitEvent} onChange={() => errors.form && setErrors({})} className="grid gap-3 text-sm font-semibold">
            <Field label={t("Event name", "Название мероприятия", "Иш-чаранын аталышы")}><input name="title" type="text" required maxLength={100} className={fieldStyle} /></Field>
            <Field label={t("Meeting place", "Место встречи", "Жолугушуу жери")}><input name="place" type="text" required maxLength={100} className={fieldStyle} /></Field>
            <div className="grid gap-1"><span>{t("Organizer and contacts", "Организатор и контакты", "Уюштуруучу жана байланыш")}</span><div className={`${fieldStyle} flex min-h-11 flex-col justify-center gap-0.5`}><span>{partner.org}</span><span className="text-xs font-normal text-[var(--ink-soft)]">{partner.phone} · {partner.email}</span></div></div>
            <Field label={t("Description", "Описание", "Сүрөттөмө")}><textarea name="description" required minLength={8} maxLength={420} rows={3} className={`${fieldStyle} min-h-20 resize-y`} /></Field>
            <Field label={t("Category", "Категория", "Категория")}><select name="category" className={fieldStyle}>{eventCategories.map((c, i) => <option key={i} value={i}>{t(...c)}</option>)}</select></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label={t("Date", "Дата", "Күнү")}><input name="date" type="date" required min={new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Bishkek" })} className={fieldStyle} /></Field>
              <Field label={t("Time", "Время", "Убактысы")}><input name="time" type="time" required className={fieldStyle} /></Field>
            </div>
            <Field label={t("Maximum participants", "Максимум участников", "Катышуучулардын эң көп саны")}><input name="capacity" type="number" required min={1} max={10000} defaultValue={30} className={fieldStyle} /></Field>
            <Field label={t("Conditions (optional)", "Условия участия (необязательно)", "Катышуу шарттары (милдеттүү эмес)")}><input name="terms" type="text" maxLength={200} className={fieldStyle} /></Field>
            <Field label={t("Bonus points", "Бонусные баллы", "Бонус упайлар")}><input name="bonus" type="number" min={0} max={200} defaultValue={50} required className={fieldStyle} /></Field>
            <Field label={t("Cover image (optional)", "Обложка (необязательно)", "Мукаба (милдеттүү эмес)")}>
              <input type="file" accept="image/png,image/jpeg,image/webp" className={fieldStyle} onChange={(e) => { const file = e.target.files?.[0]; setCover(file ? URL.createObjectURL(file) : ""); }} />
            </Field>
            {errors.form && <p role="alert" className="text-sm text-[#85483f]">{errors.form}</p>}
            <button className="primary-button">{t("Add event", "Добавить мероприятие", "Иш-чара кошуу")}</button>
          </form>
        </Sheet>
      )}

      {open && (
        <Sheet title={t("About the event", "О мероприятии", "Иш-чара жөнүндө")} onClose={() => setOpenId(null)}>
          <div className="mb-4 overflow-hidden rounded-[18px]"><EventCover cover={open.cover} category={open.category} /></div>
          <EventInfo event={open} user={user} />
          {open.terms && <p className="mt-3 text-sm">{t("Conditions", "Условия", "Шарттар")}: {open.terms}</p>}
          {open.bonus > 0 && <p className="mt-3 text-sm font-bold">{t("Bonus", "Бонус", "Бонус")}: +{open.bonus} {t("points", "баллов", "упай")}</p>}
          <p className="my-3 text-sm text-[var(--ink-soft)]">{t("This is a demo sign-up and lasts for this session only.", "Запись демонстрационная и действует только в этой сессии.", "Бул демо жазылуу, ушул сеанста гана сакталат.")}</p>
          {!joined && <button className="primary-button" disabled={!!full} onClick={() => onJoin(open.id)}>{full ? t("No places left", "Мест нет", "Орун жок") : t("Join event", "Записаться на мероприятие", "Иш-чарага жазылуу")}</button>}
          {joined && !attended && <div className="grid gap-2"><button className="primary-button" onClick={() => onLeave(open.id)}>{t("Cancel registration", "Отменить запись", "Каттоону жокко чыгаруу")}</button><p className="text-sm font-semibold">{t("You are registered for this event.", "Вы записаны на мероприятие.", "Сиз бул иш-чарага катталдыңыз.")}</p><button className="secondary-button !mt-0" onClick={() => onAttend(open)}>{t("Demo: confirm attendance", "Демо: подтвердить участие", "Демо: катышууну тастыктоо")}</button></div>}
          {attended && <p className="rounded-xl bg-[var(--pale)] p-3 text-sm font-bold">{t("Your participation is confirmed. The certificate is in your profile.", "Ваше участие подтверждено. Сертификат находится в профиле.", "Катышууңуз тастыкталды. Сертификат профилиңизде.")}</p>}
        </Sheet>
      )}
    </section>
  );
}

// user = идентификатор аккаунта (email), name = имя для сертификата
export function Certificates({ user, name, events }: { user: string; name: string; events: EcoEvent[] }) {
  const { t } = useI18n();
  const mine = events.filter((e) => e.attended.includes(user));
  return (
    <>
      <div className="section-title profile-title"><div><p>{t("YOUR CERTIFICATES", "ВАШИ СЕРТИФИКАТЫ", "СИЗДИН СЕРТИФИКАТТАР")}</p><h2>{t("QR certificates", "QR-сертификаты", "QR сертификаттар")}</h2></div><span>{mine.length}</span></div>
      {!mine.length && <div className="empty-coupons"><span><Icon name="ticket" /></span><div><b>{t("No certificates yet", "Сертификатов пока нет", "Азырынча сертификат жок")}</b><p>{t("Join an event to get your first one.", "Примите участие в мероприятии, чтобы получить первый.", "Биринчисин алуу үчүн иш-чарага катышыңыз.")}</p></div></div>}
      <div className="grid gap-3">
        {mine.map((e) => {
          const code = `ECO-CERT-${e.id}`;
          return (
            <article key={e.id} className={`${panel} grid justify-items-center gap-1.5 p-4 text-center`}>
              <span className={labelStyle}>{t("Certificate of participation", "Сертификат участника", "Катышуучунун сертификаты")}</span>
              <p className="mt-1 text-xl font-extrabold">{name}</p>
              <p className="text-sm text-[var(--ink-soft)]">{t(...e.title)} · {new Date(e.starts).toLocaleDateString("ru-RU")}</p>
              <p className="text-sm text-[var(--ink-soft)]">{t(...e.organizer)}</p>
              <div className="my-2"><QrCode size={150} value={`${code}\n${name}\n${t(...e.title)}\n${t(...e.organizer)}`} /></div>
              <code className="rounded-lg bg-[var(--pale)] px-3 py-2 text-sm font-bold tracking-wide">{code}</code>
            </article>
          );
        })}
      </div>
    </>
  );
}
