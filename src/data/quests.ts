// ТЕСТОВЫЕ ДАННЫЕ: задания на трёх языках.
// Когда бэкенд будет готов, этот список придёт с сервера (GET /tasks),
// и файл можно будет удалить.

import type { Language, Quest } from "../types";

export const questTranslations: Record<Language, Quest[]> = {
  en: [
    {
      id: 1,
      title: "Say No to Plastic",
      description: "Avoid single-use plastic bags today.",
      details:
        "Bring a tote bag when you shop and politely refuse every single-use plastic bag for the day. One small habit can prevent hundreds of bags from reaching Bishkek's landfills each year.",
      reward: 50,
      icon: "bag",
      tone: "mint",
    },
    {
      id: 2,
      title: "Green Walk",
      description: "Choose walking instead of using a car.",
      details:
        "Walk for at least 20 minutes instead of taking a car or taxi. Enjoy the city at a slower pace while reducing emissions and adding healthy movement to your day.",
      reward: 40,
      icon: "walk",
      tone: "sun",
    },
    {
      id: 3,
      title: "Clean Your City",
      description: "Collect litter in a public area.",
      details:
        "Spend 15 minutes collecting litter in your campus, neighborhood, or a public park. Sort recyclables where possible and make a shared space brighter for everyone.",
      reward: 100,
      icon: "trash",
      tone: "forest",
    },
    {
      id: 4,
      title: "Reusable Day",
      description: "Use a reusable bottle or cup.",
      details:
        "Skip disposable cups and bottles all day. Fill your reusable bottle before class or hand your own cup to your favorite local café.",
      reward: 30,
      icon: "bottle",
      tone: "sky",
    },
    {
      id: 5,
      title: "Plant Something Green",
      description: "Plant or take care of a plant.",
      details:
        "Plant a seed, water a campus flower bed, or take care of a houseplant. Healthy plants help clean the air and make everyday spaces calmer.",
      reward: 80,
      icon: "plant",
      tone: "lime",
    },
  ],
  ru: [
    { id: 1, title: "Без пластика", description: "Сегодня откажитесь от одноразовых пакетов.", details: "Возьмите с собой тканевую сумку и вежливо отказывайтесь от одноразовых пакетов весь день. Одна небольшая привычка может ежегодно спасать сотни пакетов от попадания на свалки Бишкека.", reward: 50, icon: "bag", tone: "mint" },
    { id: 2, title: "Зелёная прогулка", description: "Выберите прогулку вместо поездки на машине.", details: "Пройдитесь пешком не менее 20 минут вместо поездки на машине или такси. Наслаждайтесь городом, сокращайте выбросы и добавьте полезное движение в свой день.", reward: 40, icon: "walk", tone: "sun" },
    { id: 3, title: "Чистый город", description: "Соберите мусор в общественном месте.", details: "Потратьте 15 минут на уборку мусора в кампусе, своём районе или парке. По возможности сортируйте отходы и сделайте общее пространство приятнее для всех.", reward: 100, icon: "trash", tone: "forest" },
    { id: 4, title: "День многоразовых вещей", description: "Используйте многоразовую бутылку или кружку.", details: "На весь день откажитесь от одноразовых стаканчиков и бутылок. Наполните свою бутылку перед занятиями или возьмите кружку в любимое кафе.", reward: 30, icon: "bottle", tone: "sky" },
    { id: 5, title: "Посади зелень", description: "Посадите растение или позаботьтесь о нём.", details: "Посадите семя, полейте клумбу в кампусе или позаботьтесь о домашнем растении. Здоровые растения очищают воздух и делают пространство уютнее.", reward: 80, icon: "plant", tone: "lime" },
  ],
  ky: [
    { id: 1, title: "Пластиктен баш тарт", description: "Бүгүн бир жолку желим баштыктарды колдонбоңуз.", details: "Дүкөнгө кездеме баштык алып барып, бир жолку желим баштыктардан сылык баш тартыңыз. Бир кичинекей адат жыл сайын жүздөгөн баштыктын Бишкектин таштанды жайларына түшүшүнө жол бербейт.", reward: 50, icon: "bag", tone: "mint" },
    { id: 2, title: "Жашыл сейилдөө", description: "Унаанын ордуна жөө басууну тандаңыз.", details: "Унаа же такси менен баруунун ордуна кеминде 20 мүнөт жөө басыңыз. Шаарды жайыраак темпте көрүп, зыяндуу газдарды азайтып, ден соолукка пайдалуу кыймыл жасаңыз.", reward: 40, icon: "walk", tone: "sun" },
    { id: 3, title: "Шаарыңды тазала", description: "Коомдук жерде таштанды чогултуңуз.", details: "Кампусуңузда, районуңузда же паркта 15 мүнөт таштанды чогултуңуз. Мүмкүн болсо кайра иштетилчү калдыктарды бөлүп, жалпы мейкиндикти баарына жагымдуу кылыңыз.", reward: 100, icon: "trash", tone: "forest" },
    { id: 4, title: "Кайра колдонуу күнү", description: "Кайра колдонулуучу бөтөлкө же чыны колдонуңуз.", details: "Бир күн бою бир жолку стакан жана бөтөлкөлөрдөн баш тартыңыз. Сабакка чейин бөтөлкөңүздү толтуруңуз же сүйүктүү кафеңизге өз чыныңызды алып барыңыз.", reward: 30, icon: "bottle", tone: "sky" },
    { id: 5, title: "Жашылдык отургуз", description: "Өсүмдүк отургузуңуз же ага кам көрүңүз.", details: "Үрөн отургузуңуз, кампустагы гүлдөрдү сугарыңыз же үй өсүмдүгүнө кам көрүңүз. Өсүмдүктөр абаны тазалап, айлана-чөйрөнү жагымдуу кылат.", reward: 80, icon: "plant", tone: "lime" },
  ],
};
