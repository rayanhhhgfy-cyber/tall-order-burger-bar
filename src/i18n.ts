/* Every user-facing string in English and Arabic. The Tall component
   picks a side with `lang` and the page flips to RTL for Arabic. */

export type Lang = "en" | "ar";

export const STRINGS = {
  en: {
    navMenu: "Menu",
    navGrill: "Our grill",
    navVisit: "Visit",
    navOrder: "Order",
    navLabel: "Main",
    findTable: "Find a table",
    langLabel: "Switch to Arabic",
    langShort: "عربي",
    eyebrow: "Burger bar · open 11 to 11",
    titleA: "Stack it ",
    titleEm: "your",
    titleB: " way.",
    sub: "Pick your layers from the tray. We grill it, stack it and have it ready in ",
    howTitle: "How it works",
    howBody: "Tap a layer below to drop it on. Tap anything in the stack to take it off.",
    justAdded: "Just added",
    yourOrder: "Your order",
    pickup: "pick-up",
    justBun: "Just a bun so far. Pick a layer below.",
    stackHeight: "Stack height",
    total: "Total",
    crownIt: "Crown it",
    buildAnother: "Build another",
    startOver: "Start over",
    maxed: "That is as tall as we go.",
    trayNote: "Tap to add · tap the stack to remove",
    takeOff: "Take off",
    takeOffOne: "Take off one",
    orderPlaced: "Order placed",
    onTheGrill: "It is on the ",
    grillWord: "grill.",
    close: "Close",
    layerKind: "layer",
    layerKinds: "kinds of layer",
    tallWord: "tall",
    readyPickup: "Ready for pick-up in ",
    // Visit modal
    visitTitle: "Visit us",
    visitHours: "Open daily · 11:00 – 23:00",
    visitBody: "Walk-ins are always welcome. Book a table below and we will hold it for 15 minutes past your time.",
    visitBook: "Book a table",
    // Booking modal
    bookTitle: "Find a table",
    bookName: "Your name",
    bookNamePh: "e.g. Rayyan",
    bookDate: "Date",
    bookTime: "Time",
    bookGuests: "Guests",
    bookSubmit: "Confirm booking",
    bookNeed: "Please add your name and pick a date.",
    bookedTitle: "Table booked!",
    bookedBody: "We will hold your table for 15 minutes past the booking time.",
    bookRef: "Booking ref",
    bookAnother: "Book another table",
    guestOne: "guest",
    guestMany: "guests",
  },
  ar: {
    navMenu: "القائمة",
    navGrill: "مشوانا",
    navVisit: "زورونا",
    navOrder: "اطلب",
    navLabel: "التنقل",
    findTable: "احجز طاولة",
    langLabel: "التبديل إلى الإنجليزية",
    langShort: "EN",
    eyebrow: "بار برجر · مفتوح من 11 إلى 11",
    titleA: "ركّبها على ",
    titleEm: "ذوقك",
    titleB: ".",
    sub: "اختر الطبقات من الصينية. نشويها ونركّبها وتكون جاهزة خلال ",
    howTitle: "كيف تشتغل",
    howBody: "اضغط على طبقة بالأسفل لتنزل فوق البرجر. واضغط على أي قطعة في البرجر لتشيلها.",
    justAdded: "أُضيفت للتو",
    yourOrder: "طلبك",
    pickup: "استلام",
    justBun: "لسه خبز بس. اختر طبقة من الأسفل.",
    stackHeight: "ارتفاع البرجر",
    total: "المجموع",
    crownIt: "توّجها",
    buildAnother: "برجر ثاني",
    startOver: "ابدأ من جديد",
    maxed: "هذا أطول حدّ ممكن.",
    trayNote: "اضغط للإضافة · واضغط على البرجر للإزالة",
    takeOff: "أزل",
    takeOffOne: "أزل واحدة من",
    orderPlaced: "تم تأكيد الطلب",
    onTheGrill: "صارت على ",
    grillWord: "المشواة.",
    close: "إغلاق",
    layerKind: "طبقة",
    layerKinds: "أنواع طبقات",
    tallWord: "بارتفاع",
    readyPickup: "جاهزة للاستلام خلال ",
    // Visit modal
    visitTitle: "زورونا",
    visitHours: "مفتوح يومياً · 11:00 – 23:00",
    visitBody: "الدخول بدون حجز مرحّب به دائماً. احجز طاولة من الأسفل وسنحتفظ بها 15 دقيقة بعد وقت حجزك.",
    visitBook: "احجز طاولة",
    // Booking modal
    bookTitle: "احجز طاولة",
    bookName: "اسمك",
    bookNamePh: "مثال: ريان",
    bookDate: "التاريخ",
    bookTime: "الوقت",
    bookGuests: "عدد الضيوف",
    bookSubmit: "أكّد الحجز",
    bookNeed: "فضلاً أدخل اسمك واختر التاريخ.",
    bookedTitle: "تم حجز الطاولة!",
    bookedBody: "سنحتفظ بطاولتك 15 دقيقة بعد وقت الحجز.",
    bookRef: "مرجع الحجز",
    bookAnother: "احجز طاولة أخرى",
    guestOne: "ضيف",
    guestMany: "ضيوف",
  },
} as const;

export type Strings = (typeof STRINGS)[Lang];

export const LANG_KEY = "tall-order-lang";
export const BOOKING_KEY = "tall-order-booking";

export const TIME_SLOTS: string[] = (() => {
  const out: string[] = [];
  for (let h = 11; h <= 22; h++) {
    out.push(`${String(h).padStart(2, "0")}:00`);
    if (h < 22) out.push(`${String(h).padStart(2, "0")}:30`);
  }
  return out;
})();

export function todayLocal(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
