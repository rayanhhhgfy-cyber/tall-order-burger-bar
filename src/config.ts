/* ── Everything you are likely to change lives in this file ─────────
   Brand, prices, the layers on the tray and how they sit in the stack.
   Swap an image in public/img, keep the file name, and it just works. */
export const BRAND = {
  name: "Tall Order",
  tagline: "Burgers built by you",
  ready: "about 12 minutes",
  currency: "$",
};

export const NAV = ["menu", "grill", "visit", "order"] as const;
export type NavKey = (typeof NAV)[number];

/* The bun comes with every burger: one price for both halves. */
export const BUN = {
  name: "Brioche bun",
  nameAr: "خبز بريوش",
  price: 3,
  /* ratio = image height ÷ width. rise = how much of the image's height
     the stack grows by once this piece is on. sink = how far the piece
     settles into whatever is under it (as a share of its own height). */
  bottom: { img: "bun-bottom.webp", w: 1, ratio: 0.272, rise: 0.74 },
  top: { img: "bun-top.webp", w: 0.99, ratio: 0.399, sink: 0.07 },
};

export type Layer = {
  id: string;
  name: string;
  nameAr: string;
  note: string;
  noteAr: string;
  price: number;
  img: string;
  /** width, where 1 is the width of the bun */
  w: number;
  ratio: number;
  rise: number;
  sink: number;
};

export const LAYERS: Layer[] = [
  { id: "beef", name: "Beef patty", nameAr: "لحم بقري", note: "Chuck and short rib, smashed on a hot plate.", noteAr: "لحم بقري من الكتف والأضلاع، يُسحق على صاج ساخن.", price: 4.5, img: "beef.webp", w: 0.98, ratio: 0.353, rise: 0.6, sink: 0.14 },
  { id: "chicken", name: "Crispy chicken", nameAr: "دجاج مقرمش", note: "Buttermilk thigh, fried until it shatters.", noteAr: "فخذ دجاج متبّل باللبن، يُقلى حتى يصبح مقرمشاً.", price: 4.5, img: "chicken.webp", w: 1.08, ratio: 0.306, rise: 0.56, sink: 0.2 },
  { id: "cheese", name: "Cheddar", nameAr: "جبنة شيدر", note: "Aged twelve months, melted over the edge.", noteAr: "معتّقة اثني عشر شهراً، تذوب وتسيل على الأطراف.", price: 1, img: "cheese.webp", w: 1, ratio: 0.378, rise: 0.2, sink: 0.6 },
  { id: "bacon", name: "Bacon", nameAr: "بيكون", note: "Streaky, smoked over applewood, extra crisp.", noteAr: "شرائح مدخّنة على خشب التفاح، مقرمشة جداً.", price: 2, img: "bacon.webp", w: 1.02, ratio: 0.204, rise: 0.42, sink: 0.36 },
  { id: "lettuce", name: "Lettuce", nameAr: "خس", note: "Frilly green leaf, cold from the crate.", noteAr: "ورق أخضر مموّج، بارد من الصندوق.", price: 0.5, img: "lettuce.webp", w: 1.08, ratio: 0.241, rise: 0.32, sink: 0.45 },
  { id: "tomato", name: "Tomato", nameAr: "طماطم", note: "Thick slices, salted just before they go on.", noteAr: "شرائح سميكة، تُملّح قبل وضعها مباشرة.", price: 0.5, img: "tomato.webp", w: 0.92, ratio: 0.267, rise: 0.34, sink: 0.36 },
  { id: "onion", name: "Red onion", nameAr: "بصل أحمر", note: "Raw rings for bite. Ask and we will grill them.", noteAr: "حلقات نيئة تعطي قرشة. اطلب وسنشويها لك.", price: 0.5, img: "onion.webp", w: 0.88, ratio: 0.194, rise: 0.36, sink: 0.4 },
  { id: "pickles", name: "Pickles", nameAr: "مخلل", note: "Crinkle-cut, brined in the back room.", noteAr: "شرائح مموّجة، مخلّلة في المطبخ الخلفي.", price: 0.5, img: "pickles.webp", w: 0.86, ratio: 0.168, rise: 0.36, sink: 0.42 },
  { id: "egg", name: "Fried egg", nameAr: "بيض مقلي", note: "Sunny side up, lacy at the edge.", noteAr: "بيضة بصفار سائل وحواف مقرمشة.", price: 1.5, img: "egg.webp", w: 0.98, ratio: 0.221, rise: 0.3, sink: 0.42 },
  { id: "sauce", name: "House sauce", nameAr: "صلصة البيت", note: "Mayo, mustard, pickle and a little smoke.", noteAr: "مايونيز وخردل ومخلل مع لمسة دخان.", price: 0.5, img: "sauce.webp", w: 0.94, ratio: 0.27, rise: 0.16, sink: 0.62 },
];

export const SIDES = [
  { id: "fries", name: "Fries", nameAr: "بطاطس مقلية", price: 3.5, img: "fries.webp" },
  { id: "shake", name: "Vanilla shake", nameAr: "ميلك شيك فانيليا", price: 5, img: "shake.webp" },
];

/* The burger the page opens with, bottom to top. */
export const START = ["beef", "cheese"];

/* The most layers one burger can hold before the tray stops adding. */
export const MAX_LAYERS = 12;

/* How wide the bun is in real life, for the ruler beside the stack. */
export const BUN_CM = 11;
