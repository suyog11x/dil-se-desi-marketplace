export const marketCategories = [
  { id: "street-food", name: "Street Food", note: "Hot, fresh & local" },
  { id: "homemade", name: "Homemade Specials", note: "Recipes from home" },
  { id: "handloom", name: "Handloom & Textiles", note: "Woven with care" },
  { id: "crafts", name: "Handmade Crafts", note: "Made by hand" },
  { id: "produce", name: "Fresh Produce", note: "Picked nearby" },
  { id: "essentials", name: "Local Essentials", note: "Everyday, reimagined" },
] as const;

export type MarketCategoryId = (typeof marketCategories)[number]["id"];

export type Vendor = {
  id: string;
  name: string;
  category: string;
  description: string;
  location: string;
  rating: number;
  reviews: number;
  distance: number;
  open: boolean;
  hours: string;
  image: string;
  established: string;
};

export type CustomOption = { name: string; priceDelta: number };

export type ProductOption = {
  label: string;
  options: CustomOption[];
};

export type Product = {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  category: MarketCategoryId;
  price: number;
  image: string;
  inStock: boolean;
  stockCount: number;
  popularity: number;
  options: ProductOption[];
  unit?: string;
};

export const vendors: Vendor[] = [
  {
    id: "basava-benne-dosa",
    name: "Basava Benne Dosa",
    category: "Street Food",
    description: "Crisp, butter-kissed dosas made the old Bengaluru way.",
    location: "Basavanagudi, Bengaluru",
    rating: 4.9,
    reviews: 312,
    distance: 0.8,
    open: true,
    hours: "8:00 am – 2:30 pm",
    image: "/images/market-hero.jpg",
    established: "Since 1987",
  },
  {
    id: "namma-chaat-corner",
    name: "Namma Chaat Corner",
    category: "Street Food",
    description: "A little roadside counter with a lot of crunch and chutney.",
    location: "Jayanagar 4th Block, Bengaluru",
    rating: 4.8,
    reviews: 186,
    distance: 1.4,
    open: true,
    hours: "4:00 pm – 10:00 pm",
    image: "/images/chaat-stall.jpg",
    established: "Since 2006",
  },
  {
    id: "kittur-handloom-studio",
    name: "Kittur Handloom Studio",
    category: "Handloom & Textiles",
    description: "Small-batch Ilkal-inspired weaves, made slowly on a handloom.",
    location: "Malleshwaram, Bengaluru",
    rating: 4.9,
    reviews: 94,
    distance: 2.2,
    open: true,
    hours: "10:00 am – 7:00 pm",
    image: "/images/handloom-studio.jpg",
    established: "Since 2018",
  },
  {
    id: "aajis-kitchen",
    name: "Aaji's Kitchen",
    category: "Homemade Specials",
    description: "Sunday-lunch comfort and garden-fresh ingredients, every day.",
    location: "Vijayanagar, Bengaluru",
    rating: 4.7,
    reviews: 128,
    distance: 2.8,
    open: true,
    hours: "11:30 am – 8:00 pm",
    image: "/images/desi-pickles.jpg",
    established: "Since 1992",
  },
  {
    id: "malaprabha-pottery",
    name: "Malaprabha Pottery",
    category: "Handmade Crafts",
    description: "Everyday terracotta, shaped by hand beside the Malaprabha river.",
    location: "Basavanagudi, Bengaluru",
    rating: 4.8,
    reviews: 67,
    distance: 1.1,
    open: false,
    hours: "10:00 am – 6:00 pm",
    image: "/images/pottery-studio.jpg",
    established: "Since 2011",
  },
  {
    id: "desi-pickle-house",
    name: "Desi Pickle House",
    category: "Homemade Specials",
    description: "Sun-cured pickles and spice blends from a family recipe book.",
    location: "Chamarajpet, Bengaluru",
    rating: 4.9,
    reviews: 203,
    distance: 1.7,
    open: true,
    hours: "9:30 am – 6:30 pm",
    image: "/images/desi-pickles.jpg",
    established: "Since 1976",
  },
];

const sizeOptions: ProductOption = {
  label: "Portion",
  options: [
    { name: "Regular", priceDelta: 0 },
    { name: "Large", priceDelta: 25 },
  ],
};

export const initialProducts: Product[] = [
  {
    id: "benne-masala-dosa",
    vendorId: "basava-benne-dosa",
    name: "Benne Masala Dosa",
    description: "Golden, crisp dosa with potato palya and a generous knob of butter.",
    category: "street-food",
    price: 95,
    image: "/images/market-hero.jpg",
    inStock: true,
    stockCount: 18,
    popularity: 98,
    options: [
      sizeOptions,
      { label: "Spice", options: [{ name: "Mild", priceDelta: 0 }, { name: "Medium", priceDelta: 0 }, { name: "Extra hot", priceDelta: 0 }] },
      { label: "Add-on", options: [{ name: "No extra", priceDelta: 0 }, { name: "Extra benne", priceDelta: 15 }, { name: "Cheese", priceDelta: 20 }] },
    ],
  },
  {
    id: "thatte-idli",
    vendorId: "basava-benne-dosa",
    name: "Thatte Idli & Chutney",
    description: "Soft, cloud-like rice cakes with coconut chutney and sambar.",
    category: "street-food",
    price: 65,
    image: "/images/market-hero.jpg",
    inStock: true,
    stockCount: 14,
    popularity: 83,
    options: [
      { label: "Portion", options: [{ name: "Two idlis", priceDelta: 0 }, { name: "Three idlis", priceDelta: 25 }] },
      { label: "Chutney", options: [{ name: "Classic", priceDelta: 0 }, { name: "Extra chutney", priceDelta: 10 }] },
    ],
  },
  {
    id: "pani-puri",
    vendorId: "namma-chaat-corner",
    name: "Pani Puri Kit",
    description: "Crisp puris, tangy pani and sweet chutney packed fresh for home.",
    category: "street-food",
    price: 75,
    image: "/images/chaat-stall.jpg",
    inStock: true,
    stockCount: 22,
    popularity: 92,
    options: [
      { label: "Spice", options: [{ name: "Mild", priceDelta: 0 }, { name: "Classic", priceDelta: 0 }, { name: "Firecracker", priceDelta: 0 }] },
      { label: "Puris", options: [{ name: "8 pieces", priceDelta: 0 }, { name: "12 pieces", priceDelta: 25 }] },
    ],
  },
  {
    id: "aloo-tikki-chaat",
    vendorId: "namma-chaat-corner",
    name: "Aloo Tikki Chaat",
    description: "Hot potato patties with cool curd, tamarind and crunchy sev.",
    category: "street-food",
    price: 85,
    image: "/images/chaat-stall.jpg",
    inStock: true,
    stockCount: 9,
    popularity: 86,
    options: [
      { label: "Spice", options: [{ name: "Mild", priceDelta: 0 }, { name: "Medium", priceDelta: 0 }, { name: "Extra hot", priceDelta: 0 }] },
      { label: "Add-on", options: [{ name: "No extra", priceDelta: 0 }, { name: "Extra sev", priceDelta: 10 }] },
    ],
  },
  {
    id: "ilkal-cotton-dupatta",
    vendorId: "kittur-handloom-studio",
    name: "Ilkal Cotton Dupatta",
    description: "A light, handwoven cotton layer with a traditional contrast border.",
    category: "handloom",
    price: 890,
    image: "/images/handloom-studio.jpg",
    inStock: true,
    stockCount: 6,
    popularity: 88,
    options: [
      { label: "Colour", options: [{ name: "Indigo & rust", priceDelta: 0 }, { name: "Saffron & green", priceDelta: 0 }, { name: "Black & red", priceDelta: 0 }] },
      { label: "Length", options: [{ name: "Standard", priceDelta: 0 }, { name: "Long", priceDelta: 120 }] },
    ],
  },
  {
    id: "handwoven-runner",
    vendorId: "kittur-handloom-studio",
    name: "Handwoven Table Runner",
    description: "A softly textured cotton runner finished with hand-knotted edges.",
    category: "handloom",
    price: 650,
    image: "/images/handloom-studio.jpg",
    inStock: true,
    stockCount: 4,
    popularity: 73,
    options: [
      { label: "Colour", options: [{ name: "Indigo", priceDelta: 0 }, { name: "Marigold", priceDelta: 0 }] },
      { label: "Length", options: [{ name: "4 ft", priceDelta: 0 }, { name: "6 ft", priceDelta: 180 }] },
    ],
  },
  {
    id: "aajis-lunch-box",
    vendorId: "aajis-kitchen",
    name: "Aaji's Lunch Box",
    description: "Today's home-style meal with rice, seasonal curry and a little pickle.",
    category: "homemade",
    price: 160,
    image: "/images/desi-pickles.jpg",
    inStock: true,
    stockCount: 12,
    popularity: 89,
    options: [
      { label: "Portion", options: [{ name: "Regular", priceDelta: 0 }, { name: "Hearty", priceDelta: 35 }] },
      { label: "Spice", options: [{ name: "Mild", priceDelta: 0 }, { name: "Medium", priceDelta: 0 }] },
    ],
  },
  {
    id: "garden-greens-basket",
    vendorId: "aajis-kitchen",
    name: "Garden Greens Basket",
    description: "A small seasonal bundle of greens and herbs from nearby growers.",
    category: "produce",
    price: 110,
    image: "/images/desi-pickles.jpg",
    inStock: true,
    stockCount: 7,
    popularity: 62,
    unit: "per basket",
    options: [{ label: "Bundle", options: [{ name: "Small", priceDelta: 0 }, { name: "Family", priceDelta: 70 }] }],
  },
  {
    id: "terracotta-tumbler-set",
    vendorId: "malaprabha-pottery",
    name: "Terracotta Tumbler Set",
    description: "Four hand-shaped, unglazed tumblers that keep water cool.",
    category: "crafts",
    price: 420,
    image: "/images/pottery-studio.jpg",
    inStock: true,
    stockCount: 5,
    popularity: 80,
    options: [
      { label: "Finish", options: [{ name: "Natural clay", priceDelta: 0 }, { name: "Indigo rim", priceDelta: 50 }] },
      { label: "Set", options: [{ name: "Set of 2", priceDelta: -160 }, { name: "Set of 4", priceDelta: 0 }] },
    ],
  },
  {
    id: "clay-diya-set",
    vendorId: "malaprabha-pottery",
    name: "Handmade Clay Diya Set",
    description: "Ten small, hand-pinched diyas for a warm evening glow.",
    category: "crafts",
    price: 280,
    image: "/images/pottery-studio.jpg",
    inStock: false,
    stockCount: 0,
    popularity: 71,
    options: [{ label: "Finish", options: [{ name: "Natural clay", priceDelta: 0 }, { name: "Hand-painted", priceDelta: 90 }] }],
  },
  {
    id: "mango-pickle",
    vendorId: "desi-pickle-house",
    name: "Sun-Cured Mango Pickle",
    description: "Raw mango, roasted mustard and a slow cure in sesame oil.",
    category: "homemade",
    price: 240,
    image: "/images/desi-pickles.jpg",
    inStock: true,
    stockCount: 16,
    popularity: 95,
    unit: "250 g jar",
    options: [
      { label: "Jar", options: [{ name: "250 g", priceDelta: 0 }, { name: "500 g", priceDelta: 210 }] },
      { label: "Heat", options: [{ name: "Medium", priceDelta: 0 }, { name: "Extra hot", priceDelta: 0 }] },
    ],
  },
  {
    id: "milagai-podi",
    vendorId: "desi-pickle-house",
    name: "Milagai Podi",
    description: "A toasty, nutty podi made for idli, dosa and weekday dinners.",
    category: "essentials",
    price: 160,
    image: "/images/desi-pickles.jpg",
    inStock: true,
    stockCount: 11,
    popularity: 78,
    unit: "150 g pouch",
    options: [{ label: "Pack", options: [{ name: "150 g", priceDelta: 0 }, { name: "300 g", priceDelta: 140 }] }],
  },
];

export const vendorFor = (vendorId: string) => vendors.find((vendor) => vendor.id === vendorId);

export const categoryName = (categoryId: string) =>
  marketCategories.find((category) => category.id === categoryId)?.name ?? categoryId;

export const formatRupees = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);