import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const DAY = 86_400_000;
/** A date `days` from today at the given Tehran hour. */
function at(days: number, hour: number) {
  const d = new Date(Date.now() + days * DAY);
  const ymd = d.toLocaleDateString("en-CA", { timeZone: "Asia/Tehran" });
  return new Date(`${ymd}T${String(hour).padStart(2, "0")}:00:00+03:30`);
}

type Day = { title: string; description: string };
type SeedTour = {
  leader: "ali" | "maryam";
  title: string;
  description: string;
  origin: string;
  destination: string;
  stops: string[];
  itinerary: Day[];
  start: number;
  nights: number;
  transportation: string;
  minCapacity: number;
  maxCapacity: number;
  basePrice: number;
  requirements: string;
  coverImage: string;
  status?: "DRAFT" | "PUBLISHED";
  services: { title: string; description?: string; price: number }[];
  takenSeats: number;
};

const tours: SeedTour[] = [
  {
    leader: "ali",
    title: "اصفهان، نصف جهان",
    description:
      "چهار روز در اصفهان؛ از میدان نقش جهان و مسجد شیخ لطف‌الله تا پل‌های زاینده‌رود و محله‌ی جلفا. سرعت برنامه آرام است تا فرصت عکاسی و قدم‌زدن در بازار را داشته باشید. در مسیر رفت، توقف کوتاهی در کاشان داریم.",
    origin: "تهران",
    destination: "اصفهان",
    stops: ["کاشان"],
    itinerary: [
      { title: "حرکت و کاشان", description: "حرکت صبح از تهران، بازدید از خانه‌ی طباطبایی‌ها و رسیدن به اصفهان در غروب." },
      { title: "میدان نقش جهان", description: "مسجد امام، مسجد شیخ لطف‌الله، کاخ عالی‌قاپو و بازار قیصریه." },
      { title: "جلفا و زاینده‌رود", description: "کلیسای وانک، کوچه‌های جلفا و قدم‌زدن شبانه روی سی‌وسه‌پل و پل خواجو." },
      { title: "بازگشت", description: "صبحانه، خرید سوغات و حرکت به سمت تهران." },
    ],
    start: 18,
    nights: 3,
    transportation: "اتوبوس VIP رفت و برگشت",
    minCapacity: 8,
    maxCapacity: 20,
    basePrice: 4_850_000,
    requirements: "همراه داشتن کارت ملی الزامی است. کفش راحت برای پیاده‌روی همراه داشته باشید.",
    coverImage: "/tours/isfahan.jpg",
    services: [
      { title: "اتاق یک‌نفره", description: "اقامت بدون هم‌اتاقی در هتل", price: 1_200_000 },
      { title: "بیمه‌ی مسافرتی تکمیلی", price: 150_000 },
      { title: "ناهار سنتی در خانه‌ی تاریخی", description: "روز دوم، در بافت قدیم", price: 380_000 },
    ],
    takenSeats: 11,
  },
  {
    leader: "ali",
    title: "شیراز، شهر شعر و نارنج",
    description:
      "سفری سه‌روزه به شیراز با بازدید از مسجد نصیرالملک در نور صبح، باغ ارم، حافظیه و سعدیه. یک نیم‌روز هم به تخت جمشید و نقش رستم اختصاص دارد.",
    origin: "تهران",
    destination: "شیراز",
    stops: ["مرودشت"],
    itinerary: [
      { title: "ورود و حافظیه", description: "پرواز صبح، استقرار در هتل و عصر در حافظیه." },
      { title: "نصیرالملک و تخت جمشید", description: "صبح زود در مسجد نصیرالملک؛ بعدازظهر تخت جمشید و نقش رستم." },
      { title: "باغ ارم و بازگشت", description: "باغ ارم، بازار وکیل و پرواز عصر به تهران." },
    ],
    start: 26,
    nights: 2,
    transportation: "پرواز رفت و برگشت، ون در شهر",
    minCapacity: 6,
    maxCapacity: 14,
    basePrice: 6_900_000,
    requirements: "بلیت پرواز به نام مسافر صادر می‌شود؛ نام و نام خانوادگی پروفایل باید مطابق کارت ملی باشد.",
    coverImage: "/tours/shiraz.jpg",
    services: [
      { title: "راهنمای صوتی تخت جمشید", price: 90_000 },
      { title: "شام در رستوران باغ", price: 420_000 },
    ],
    takenSeats: 9,
  },
  {
    leader: "maryam",
    title: "یزد، شهر بادگیرها",
    description:
      "سه روز در خشت‌وگل یزد؛ باغ دولت‌آباد با بلندترین بادگیر ایران، محله‌ی فهادان، آتشکده و شبی در کاروانسرای میبد.",
    origin: "تهران",
    destination: "یزد",
    stops: ["میبد"],
    itinerary: [
      { title: "قطار شبانه", description: "حرکت با قطار و رسیدن به یزد در صبح." },
      { title: "بافت تاریخی", description: "مسجد جامع، محله‌ی فهادان، باغ دولت‌آباد و غروب روی بام‌ها." },
      { title: "میبد", description: "قلعه‌ی نارین، یخچال و کاروانسرای شاه‌عباسی؛ بازگشت با قطار شب." },
    ],
    start: 33,
    nights: 2,
    transportation: "قطار رفت و برگشت",
    minCapacity: 6,
    maxCapacity: 16,
    basePrice: 3_650_000,
    requirements: "مناسب همه‌ی سنین. لباس خنک و کلاه آفتابی همراه داشته باشید.",
    coverImage: "/tours/yazd.jpg",
    services: [{ title: "کوپه‌ی چهارنفره‌ی اختصاصی", price: 650_000 }],
    takenSeats: 4,
  },
  {
    leader: "maryam",
    title: "کاشان و باغ فین، یک‌روزه",
    description: "تور یک‌روزه برای کسانی که وقت کمی دارند: باغ فین، خانه‌های تاریخی و حمام سلطان امیر احمد.",
    origin: "تهران",
    destination: "کاشان",
    stops: [],
    itinerary: [
      { title: "یک روز در کاشان", description: "حرکت ساعت ۶ صبح، باغ فین، خانه‌ی بروجردی‌ها، ناهار و بازگشت تا ساعت ۲۱." },
    ],
    start: 9,
    nights: 0,
    transportation: "ون",
    minCapacity: 4,
    maxCapacity: 12,
    basePrice: 1_450_000,
    requirements: "حرکت سر ساعت انجام می‌شود.",
    coverImage: "/tours/kashan.jpg",
    services: [{ title: "ناهار", price: 290_000 }],
    takenSeats: 7,
  },
  {
    leader: "ali",
    title: "ماسوله، روستای پلکانی",
    description:
      "آخر هفته‌ای در جنگل‌های گیلان؛ شب در اقامتگاه بوم‌گردی ماسوله، صبح مه‌آلود روی بام خانه‌ها و مسیر پیاده‌روی کنار رودخانه.",
    origin: "تهران",
    destination: "ماسوله",
    stops: ["رشت", "فومن"],
    itinerary: [
      { title: "رشت", description: "حرکت صبح، ناهار و بازار رشت، رسیدن به ماسوله در عصر." },
      { title: "ماسوله و بازگشت", description: "پیاده‌روی صبحگاهی، کلوچه‌ی فومن و بازگشت." },
    ],
    start: 14,
    nights: 1,
    transportation: "اتوبوس",
    minCapacity: 10,
    maxCapacity: 24,
    basePrice: 2_300_000,
    requirements: "کفش مناسب کوهپیمایی و لباس گرم همراه داشته باشید.",
    coverImage: "/tours/masuleh.jpg",
    services: [],
    takenSeats: 15,
  },
  {
    leader: "maryam",
    title: "تبریز و کندوان",
    description:
      "بازار سرپوشیده‌ی تبریز، ائل‌گلی و روستای صخره‌ای کندوان که مردم هنوز در خانه‌های کنده‌شده در سنگ زندگی می‌کنند.",
    origin: "تهران",
    destination: "تبریز",
    stops: ["کندوان"],
    itinerary: [
      { title: "پرواز و بازار", description: "رسیدن به تبریز، بازار تاریخی و مسجد کبود." },
      { title: "کندوان", description: "یک روز کامل در کندوان و ناهار محلی." },
      { title: "ائل‌گلی و بازگشت", description: "صبح در ائل‌گلی و پرواز عصر." },
    ],
    start: 40,
    nights: 2,
    transportation: "پرواز رفت و برگشت",
    minCapacity: 6,
    maxCapacity: 12,
    basePrice: 5_400_000,
    requirements: "همراه داشتن کارت ملی الزامی است.",
    coverImage: "/tours/kandovan.jpg",
    services: [{ title: "بیمه‌ی مسافرتی تکمیلی", price: 150_000 }],
    takenSeats: 2,
  },
  {
    leader: "ali",
    title: "شب‌های کویر مصر",
    description: "دو شب زیر آسمان پرستاره‌ی کویر مصر؛ شترسواری، تپه‌های شنی و آتش شبانه در اقامتگاه بوم‌گردی.",
    origin: "اصفهان",
    destination: "روستای مصر",
    stops: ["نائین"],
    itinerary: [
      { title: "نائین تا مصر", description: "مسجد جامع نائین و رسیدن به کویر برای غروب." },
      { title: "تپه‌های شنی", description: "شترسواری، موتور کویر و رصد آسمان شب." },
      { title: "بازگشت", description: "طلوع روی تپه‌ها و بازگشت به اصفهان." },
    ],
    start: 22,
    nights: 2,
    transportation: "خودروی شاسی‌بلند",
    minCapacity: 4,
    maxCapacity: 10,
    basePrice: 3_200_000,
    requirements: "لباس گرم برای شب کویر ضروری است.",
    coverImage: "/tours/mesr.jpg",
    services: [
      { title: "شترسواری", price: 250_000 },
      { title: "کیسه‌خواب", price: 120_000 },
    ],
    takenSeats: 3,
  },
  {
    leader: "ali",
    title: "تخت جمشید و پاسارگاد",
    description: "پیش‌نویس تور دوروزه به تخت جمشید، نقش رستم و آرامگاه کوروش.",
    origin: "شیراز",
    destination: "پاسارگاد",
    stops: ["مرودشت"],
    itinerary: [
      { title: "تخت جمشید", description: "بازدید کامل از تخت جمشید و نقش رستم." },
      { title: "پاسارگاد", description: "آرامگاه کوروش و بازگشت به شیراز." },
    ],
    start: 50,
    nights: 1,
    transportation: "ون",
    minCapacity: 4,
    maxCapacity: 12,
    basePrice: 2_100_000,
    requirements: "",
    coverImage: "/tours/persepolis.jpg",
    status: "DRAFT",
    services: [],
    takenSeats: 0,
  },
];

const travellers = [
  ["رضا", "احمدی", "MALE"],
  ["نگار", "حسینی", "FEMALE"],
  ["امیر", "کریمی", "MALE"],
  ["الهام", "موسوی", "FEMALE"],
  ["حمید", "جعفری", "MALE"],
  ["مینا", "صادقی", "FEMALE"],
  ["کاوه", "نوری", "MALE"],
  ["لیلا", "قاسمی", "FEMALE"],
  ["بهرام", "یزدانی", "MALE"],
  ["شیما", "رستمی", "FEMALE"],
  ["پویا", "طاهری", "MALE"],
  ["آزاده", "مرادی", "FEMALE"],
  ["سینا", "اکبری", "MALE"],
  ["پریسا", "شریفی", "FEMALE"],
  ["مهدی", "نجفی", "MALE"],
] as const;

async function main() {
  // Dev seed: start from a clean slate every time.
  await db.bookingSelectedService.deleteMany();
  await db.booking.deleteMany();
  await db.tourOptionalService.deleteMany();
  await db.tour.deleteMany();
  await db.user.deleteMany();

  const passwordHash = await bcrypt.hash("demo1234", 10);

  const sara = await db.user.create({
    data: {
      email: "user@demo.ir",
      passwordHash,
      firstName: "سارا",
      lastName: "محمدی",
      phone: "09121234567",
      birthDate: new Date("1996-04-12"),
      gender: "FEMALE",
    },
  });
  const ali = await db.user.create({
    data: {
      email: "leader@demo.ir",
      passwordHash,
      role: "TOUR_LEADER",
      firstName: "علی",
      lastName: "رضایی",
      phone: "09129876543",
      birthDate: new Date("1988-09-02"),
      gender: "MALE",
      bio: "راهنمای رسمی گردشگری با دوازده سال سابقه‌ی تورهای فرهنگی در اصفهان، شیراز و کویر مرکزی.",
    },
  });
  const maryam = await db.user.create({
    data: {
      email: "leader2@demo.ir",
      passwordHash,
      role: "TOUR_LEADER",
      firstName: "مریم",
      lastName: "کاظمی",
      phone: "09131112233",
      birthDate: new Date("1991-01-20"),
      gender: "FEMALE",
      bio: "کارشناس معماری ایرانی و تورلیدر شهرهای تاریخی یزد، کاشان و آذربایجان.",
    },
  });
  const others = await Promise.all(
    travellers.map(([firstName, lastName, gender], i) =>
      db.user.create({
        data: {
          email: `traveller${i + 1}@demo.ir`,
          passwordHash,
          firstName,
          lastName,
          gender,
          phone: `0912${String(3000000 + i * 7919)}`,
          birthDate: new Date(Date.UTC(1985 + (i % 12), i % 12, 1 + i)),
        },
      }),
    ),
  );

  const leaders = { ali, maryam };
  for (const t of tours) {
    const tour = await db.tour.create({
      data: {
        leaderId: leaders[t.leader].id,
        title: t.title,
        description: t.description,
        origin: t.origin,
        destination: t.destination,
        stops: t.stops,
        itinerary: t.itinerary,
        departureAt: at(t.start, 7),
        returnAt: at(t.start + t.nights, t.nights === 0 ? 21 : 19),
        transportation: t.transportation,
        minCapacity: t.minCapacity,
        maxCapacity: t.maxCapacity,
        basePrice: t.basePrice,
        requirements: t.requirements,
        coverImage: t.coverImage,
        status: t.status ?? "PUBLISHED",
        services: { create: t.services },
      },
    });
    // Sample bookings from other travellers so capacity numbers look real.
    for (const u of others.slice(0, t.takenSeats)) {
      await db.booking.create({
        data: { userId: u.id, tourId: tour.id, basePrice: tour.basePrice, totalPrice: tour.basePrice },
      });
    }
  }

  // One earlier booking for the demo user, with a service snapshot.
  const kashan = await db.tour.findFirstOrThrow({
    where: { coverImage: "/tours/kashan.jpg" },
    include: { services: true },
  });
  const lunch = kashan.services[0];
  await db.booking.create({
    data: {
      userId: sara.id,
      tourId: kashan.id,
      basePrice: kashan.basePrice,
      totalPrice: kashan.basePrice + lunch.price,
      services: { create: [{ serviceId: lunch.id, title: lunch.title, price: lunch.price }] },
    },
  });

  console.log(`Seeded ${tours.length} tours. Demo password for all accounts: demo1234`);
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
