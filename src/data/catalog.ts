export type ProductCategory =
  | "masalas"
  | "pindi-vantalu"
  | "handlooms"
  | "combos";

export type ProductSubType =
  | "spice-blend"
  | "savoury"
  | "sweet"
  | "silk"
  | "cotton"
  | "fabric"
  | "gift-box";

export type ProductColour = "red" | "yellow" | "green" | "blue" | "purple";

export interface ProductVariant {
  id: string;
  label: string;
  unitLabel: string;
  price: number | null;
  weightOrMeasure: string;
}

export interface Product {
  slug: string;
  id: string;
  name: string;
  te: string;
  category: ProductCategory;
  subType: ProductSubType;
  // Handlooms: the main colours in the product's photos, for the colour filter
  colours?: ProductColour[];
  shortDesc: string;
  story: string;
  image: string;
  // More photos shown after the main one on the product page, e.g.
  // ["/images/mutton-masala-2.jpg", "/images/mutton-masala-back.jpg"]
  gallery?: string[];
  featured?: boolean;
  variants: ProductVariant[];
  // Food only: the FSSAI veg / non-veg mark, and the common allergens among
  // the ingredients ([] = none of the listed ingredients is one)
  veg?: "veg" | "non-veg";
  allergens?: string[];
  // Can be sent outside India. Leave unset to follow the rule in
  // isExportable(): fresh sweets and boxes that hold them stay in India.
  exportable?: boolean;
  ingredientsOrMaterial: string[];
  preparationOrCare: string;
  shelfLifeOrOrigin: string;
  pairingTags: string[];
  bulkAvailable?: boolean;
}

export interface CategoryMeta {
  id: ProductCategory;
  label: string;
  te: string;
  tagline: string;
  description: string;
  heroImage: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "masalas",
    label: "Telangana masalas",
    te: "తెలంగాణ మసాలాలు",
    tagline: "Stone-ground in our own kitchen",
    description:
      "Small-batch spice blends roasted and ground following Pakka Telangana kitchen rules, with whole spices and no fillers.",
    heroImage: "/images/mutton-masala.jpg",
  },
  {
    id: "pindi-vantalu",
    label: "Pindi vantalu",
    te: "తెలంగాణ పిండి వంటలు",
    tagline: "Made in small batches",
    description:
      "Hand-piped sakinalu, crisp chekkalu, jaggery ariselu, and ghee sunnundalu prepared for everyday kitchens, Sankranti, and weddings.",
    heroImage: "/images/sakinalu.jpg",
  },
  {
    id: "handlooms",
    label: "Telangana handlooms",
    te: "తెలంగాణ చేనేత",
    tagline: "From Pochampally and Gadwal weavers",
    description:
      "Pochampally double-ikat silk and cotton sarees, dupattas and ikat fabric, and Gadwal sarees with interlocked silk borders.",
    heroImage: "/images/ikat-silk-saree.jpg",
  },
  {
    id: "combos",
    label: "Gift boxes",
    te: "పండుగ బాక్సులు",
    tagline: "Packed for weddings and festivals",
    description:
      "Curated boxes pairing our kitchen masalas, pindi vantalu, and Pochampally ikat pieces for weddings and seasonal gifting.",
    heroImage: "/images/ikat-dupatta.jpg",
  },
];

export const PRODUCTS: Product[] = [
  {
    slug: "mutton-masala",
    id: "mutton-masala",
    name: "Mutton Masala",
    te: "మటన్ మసాలా",
    category: "masalas",
    subType: "spice-blend",
    veg: "veg",
    allergens: [],
    shortDesc: "Home-style mutton curry masala stone-ground with whole aromatics",
    story:
      "Ground in small batches for Sunday curries and family dawaths. Whole green cardamom, cloves, cinnamon, star anise, red chillies, and fennel are slowly roasted before milling.",
    image: "/images/mutton-masala-pack.jpg",
    gallery: ["/images/mutton-masala-close.jpg", "/images/mutton-masala.jpg"],
    featured: true,
    variants: [
      {
        id: "mutton-masala-100g",
        label: "100 g pack",
        unitLabel: "100 g",
        price: 145,
        weightOrMeasure: "100 g",
      },
      {
        id: "mutton-masala-250g",
        label: "250 g pack",
        unitLabel: "250 g",
        price: 330,
        weightOrMeasure: "250 g",
      },
      {
        id: "mutton-masala-500g",
        label: "500 g pack",
        unitLabel: "500 g",
        price: 610,
        weightOrMeasure: "500 g",
      },
    ],
    ingredientsOrMaterial: [
      "Guntur and Warangal red chillies",
      "Coriander seeds and black peppercorns",
      "Cinnamon, green cardamom, cloves, and star anise",
      "Fennel, cumin, and stone flower (dagad phool)",
    ],
    preparationOrCare:
      "Use two heaped tablespoons per kilogram of bone-in mutton with fresh ginger-garlic paste and braised onions. Serve with Bagara annam or Jonna rotte.",
    shelfLifeOrOrigin: "Stone-ground in Hyderabad, 6 months airtight",
    pairingTags: ["Bagara annam", "Mutton curry", "Mutton dalcha"],
    bulkAvailable: true,
  },
  {
    slug: "chicken-masala",
    id: "chicken-masala",
    name: "Chicken Masala",
    te: "చికెన్ మసాలా",
    category: "masalas",
    subType: "spice-blend",
    veg: "veg",
    allergens: [],
    shortDesc: "Roasted red chilli, coriander, and curry leaf blend for curry and fry",
    story:
      "Formulated for natukodi pulusu and crisp kodi vepudu. Sun-dried red chillies, coriander seeds, cumin, and fresh curry leaves are milled for steady Telangana heat.",
    image: "/images/chicken-masala-pack.jpg",
    gallery: ["/images/chicken-masala-close.jpg", "/images/chicken-masala.jpg"],
    featured: true,
    variants: [
      {
        id: "chicken-masala-100g",
        label: "100 g pack",
        unitLabel: "100 g",
        price: 125,
        weightOrMeasure: "100 g",
      },
      {
        id: "chicken-masala-250g",
        label: "250 g pack",
        unitLabel: "250 g",
        price: 285,
        weightOrMeasure: "250 g",
      },
      {
        id: "chicken-masala-500g",
        label: "500 g pack",
        unitLabel: "500 g",
        price: 530,
        weightOrMeasure: "500 g",
      },
    ],
    ingredientsOrMaterial: [
      "Sun-dried red chillies and coriander seeds",
      "Roasted cumin and black pepper",
      "Crisp Telangana curry leaves",
      "Turmeric, cloves, and cassia bark",
    ],
    preparationOrCare:
      "Sear chicken with turmeric and ginger-garlic paste, then finish with two tablespoons of Chicken Masala and fresh coriander.",
    shelfLifeOrOrigin: "Stone-ground in Hyderabad, 6 months airtight",
    pairingTags: ["Natukodi pulusu", "Chicken fry", "Jonna rotte"],
    bulkAvailable: true,
  },
  {
    slug: "boti-masala",
    id: "boti-masala",
    name: "Boti Masala",
    te: "బోటీ మసాలా",
    category: "masalas",
    subType: "spice-blend",
    veg: "veg",
    allergens: [],
    shortDesc: "Coarse roasted spice and dry coconut blend for boti curry",
    story:
      "Boti curry is a staple of a Telangana dawath. Dark-roasted black pepper and cloves meet toasted kopra so the gravy thickens with smoky depth.",
    image: "/images/boti-masala-pack.jpg",
    gallery: ["/images/boti-masala-close.jpg", "/images/boti-masala.jpg"],
    featured: true,
    variants: [
      {
        id: "boti-masala-100g",
        label: "100 g pack",
        unitLabel: "100 g",
        price: 155,
        weightOrMeasure: "100 g",
      },
      {
        id: "boti-masala-250g",
        label: "250 g pack",
        unitLabel: "250 g",
        price: 350,
        weightOrMeasure: "250 g",
      },
      {
        id: "boti-masala-500g",
        label: "500 g pack",
        unitLabel: "500 g",
        price: 650,
        weightOrMeasure: "500 g",
      },
    ],
    ingredientsOrMaterial: [
      "Slow-toasted dry coconut (kopra)",
      "Black peppercorns and cloves",
      "Coriander seeds, cumin, and dried red chilli",
      "Cinnamon and nutmeg",
    ],
    preparationOrCare:
      "Cook cleaned boti with turmeric and onion, then simmer uncovered with two tablespoons of Boti Masala and slit green chillies.",
    shelfLifeOrOrigin: "Coarse-ground in small batches, 5 months airtight",
    pairingTags: ["Boti curry", "Jonna rotte", "Bagara annam"],
    bulkAvailable: true,
  },
  {
    slug: "talakaya-masala",
    id: "talakaya-masala",
    name: "Talakaya Masala",
    te: "తలకాయ మసాలా",
    category: "masalas",
    subType: "spice-blend",
    veg: "veg",
    allergens: [],
    shortDesc: "Mortar-ground fenugreek, garlic, and spice blend for talakaya kura",
    story:
      "Slow-cooked talakaya kura asks for toasted fenugreek, coriander, cumin, and whole black pepper pounded in small batches so the broth balances rich marrow.",
    image: "/images/talakaya-masala-pack.jpg",
    gallery: ["/images/talakaya-masala-close.jpg", "/images/talakaya-masala.jpg"],
    featured: true,
    variants: [
      {
        id: "talakaya-masala-100g",
        label: "100 g pack",
        unitLabel: "100 g",
        price: 165,
        weightOrMeasure: "100 g",
      },
      {
        id: "talakaya-masala-250g",
        label: "250 g pack",
        unitLabel: "250 g",
        price: 370,
        weightOrMeasure: "250 g",
      },
      {
        id: "talakaya-masala-500g",
        label: "500 g pack",
        unitLabel: "500 g",
        price: 680,
        weightOrMeasure: "500 g",
      },
    ],
    ingredientsOrMaterial: [
      "Roasted coriander, cumin, and fenugreek (methi)",
      "Whole black pepper, cardamom, and cloves",
      "Sun-dried red chillies and garlic aromatics",
      "Cinnamon and curry leaves",
    ],
    preparationOrCare:
      "Simmer tender talakaya pieces on a low flame with crushed garlic, two tablespoons of Talakaya Masala, and chopped coriander.",
    shelfLifeOrOrigin: "Mortar-blended in Hyderabad, 6 months airtight",
    pairingTags: ["Talakaya kura", "Ragi sankati", "Jonna rotte"],
    bulkAvailable: true,
  },
  {
    slug: "sakinalu",
    id: "sakinalu",
    name: "Sakinalu",
    te: "సకినాలు",
    category: "pindi-vantalu",
    subType: "savoury",
    veg: "veg",
    allergens: ["Sesame", "Peanut (groundnut oil)"],
    shortDesc: "Hand-piped rice flour, sesame, and ajwain spirals",
    story:
      "Local raw rice is soaked overnight, hand-piped into concentric rings onto cotton cloth, and fried golden in fresh groundnut oil with sesame seeds and ajwain.",
    image: "/images/sakinalu-studio.jpg",
    gallery: ["/images/sakinalu-close.jpg", "/images/sakinalu.jpg"],
    featured: true,
    variants: [
      {
        id: "sakinalu-250g",
        label: "250 g box",
        unitLabel: "250 g",
        price: 195,
        weightOrMeasure: "250 g",
      },
      {
        id: "sakinalu-500g",
        label: "500 g tin",
        unitLabel: "500 g",
        price: 370,
        weightOrMeasure: "500 g",
      },
      {
        id: "sakinalu-1kg",
        label: "1 kg box",
        unitLabel: "1 kg",
        price: 710,
        weightOrMeasure: "1 kg",
      },
    ],
    ingredientsOrMaterial: [
      "Soaked raw rice flour",
      "Unpolished white sesame seeds (nuvvulu)",
      "Ajwain, salt, and cold-pressed groundnut oil",
    ],
    preparationOrCare:
      "Ready to eat. Keep sealed in an airtight steel or glass tin away from moisture.",
    shelfLifeOrOrigin: "Hand-piped in small batches, 30 days shelf life",
    pairingTags: ["Sankranti", "Tea time", "Wedding gifts"],
    bulkAvailable: true,
  },
  {
    slug: "chekkalu",
    id: "chekkalu",
    name: "Chekkalu",
    te: "చెక్కలు",
    category: "pindi-vantalu",
    subType: "savoury",
    veg: "veg",
    allergens: ["Milk (butter)"],
    shortDesc: "Crisp rice-flour crackers with chana dal, chilli, and curry leaves",
    story:
      "Thin pressed rice-flour discs dotted with soaked split Bengal gram, crushed red chillies, cumin, and fresh curry leaves.",
    image: "/images/chekkalu-studio.jpg",
    gallery: ["/images/chekkalu-close.jpg", "/images/chekkalu.jpg"],
    featured: true,
    variants: [
      {
        id: "chekkalu-250g",
        label: "250 g box",
        unitLabel: "250 g",
        price: 185,
        weightOrMeasure: "250 g",
      },
      {
        id: "chekkalu-500g",
        label: "500 g box",
        unitLabel: "500 g",
        price: 350,
        weightOrMeasure: "500 g",
      },
      {
        id: "chekkalu-1kg",
        label: "1 kg box",
        unitLabel: "1 kg",
        price: 670,
        weightOrMeasure: "1 kg",
      },
    ],
    ingredientsOrMaterial: [
      "Fine rice flour and white butter",
      "Soaked chana dal (pachadi pappu)",
      "Crushed red chillies, cumin, and fresh curry leaves",
    ],
    preparationOrCare:
      "Serve alongside evening filter coffee, chai, or mango pickle.",
    shelfLifeOrOrigin: "Small-batch kitchen, 25 days shelf life",
    pairingTags: ["Evening snack", "Pindi box", "Corporate hampers"],
    bulkAvailable: true,
  },
  {
    slug: "murukulu",
    id: "murukulu",
    name: "Murukulu",
    te: "మురుకులు",
    category: "pindi-vantalu",
    subType: "savoury",
    veg: "veg",
    allergens: ["Sesame", "Milk (butter)", "Peanut (groundnut oil)"],
    shortDesc: "Crisp star-pressed rice and urad flour spirals fried fresh",
    story:
      "Rice flour blended with roasted urad dal flour and cumin is pressed through brass moulds into light golden coils.",
    image: "/images/murukulu-studio.jpg",
    gallery: ["/images/murukulu-close.jpg", "/images/murukulu.jpg"],
    variants: [
      {
        id: "murukulu-250g",
        label: "250 g box",
        unitLabel: "250 g",
        price: 175,
        weightOrMeasure: "250 g",
      },
      {
        id: "murukulu-500g",
        label: "500 g box",
        unitLabel: "500 g",
        price: 330,
        weightOrMeasure: "500 g",
      },
      {
        id: "murukulu-1kg",
        label: "1 kg box",
        unitLabel: "1 kg",
        price: 630,
        weightOrMeasure: "1 kg",
      },
    ],
    ingredientsOrMaterial: [
      "Rice flour and roasted urad dal flour",
      "Cumin seeds, sesame, and white butter",
      "Pure groundnut oil",
    ],
    preparationOrCare:
      "Transfer to an airtight jar after opening to keep the coils crisp.",
    shelfLifeOrOrigin: "Freshly fried weekly, 30 days shelf life",
    pairingTags: ["Festival box", "Travel snack"],
    bulkAvailable: true,
  },
  {
    slug: "ariselu",
    id: "ariselu",
    name: "Ariselu",
    te: "అరిసెలు",
    category: "pindi-vantalu",
    subType: "sweet",
    veg: "veg",
    allergens: ["Sesame", "Milk (ghee)"],
    shortDesc: "Soft-crisp rice flour and jaggery discs topped with white sesame",
    story:
      "Wet-milled rice flour folded into warm Telangana bellam syrup, pressed golden in ghee and groundnut oil, and finished with toasted sesame.",
    image: "/images/ariselu-studio.jpg",
    gallery: ["/images/ariselu-close.jpg", "/images/ariselu.jpg"],
    featured: true,
    variants: [
      {
        id: "ariselu-250g",
        label: "250 g (6 pcs)",
        unitLabel: "250 g",
        price: 225,
        weightOrMeasure: "250 g",
      },
      {
        id: "ariselu-500g",
        label: "500 g (12 pcs)",
        unitLabel: "500 g",
        price: 430,
        weightOrMeasure: "500 g",
      },
      {
        id: "ariselu-1kg",
        label: "1 kg box",
        unitLabel: "1 kg",
        price: 820,
        weightOrMeasure: "1 kg",
      },
    ],
    ingredientsOrMaterial: [
      "Wet-ground raw rice flour",
      "Unrefined Telangana jaggery (bellam)",
      "White sesame seeds, green cardamom, and ghee",
    ],
    preparationOrCare:
      "Warm lightly on a dry pan for ten seconds before serving for soft centres.",
    shelfLifeOrOrigin: "Made to order, 18 days shelf life",
    pairingTags: ["Sankranti", "Bathukamma", "Wedding favours"],
    bulkAvailable: true,
  },
  {
    slug: "garijalu",
    id: "garijalu",
    name: "Garijalu",
    te: "గరిజెలు",
    category: "pindi-vantalu",
    subType: "sweet",
    veg: "veg",
    allergens: ["Wheat (gluten)", "Milk (ghee)"],
    shortDesc: "Flaky half-moon pastries filled with coconut, jaggery, and cardamom",
    story:
      "Crisp crescent pastry pockets stuffed with dry coconut, roasted chana dal, and fragrant cardamom, then braided along the edge by hand.",
    image: "/images/garijalu-studio.jpg",
    gallery: ["/images/garijalu-close.jpg", "/images/garijalu.jpg"],
    variants: [
      {
        id: "garijalu-250g",
        label: "250 g (6 pcs)",
        unitLabel: "250 g",
        price: 235,
        weightOrMeasure: "250 g",
      },
      {
        id: "garijalu-500g",
        label: "500 g (12 pcs)",
        unitLabel: "500 g",
        price: 450,
        weightOrMeasure: "500 g",
      },
      {
        id: "garijalu-1kg",
        label: "1 kg box",
        unitLabel: "1 kg",
        price: 860,
        weightOrMeasure: "1 kg",
      },
    ],
    ingredientsOrMaterial: [
      "Flaky pastry shell",
      "Grated dry coconut, roasted chana dal, and jaggery",
      "Green cardamom, poppy seeds, and ghee",
    ],
    preparationOrCare: "Store in a dry airtight tin away from humidity.",
    shelfLifeOrOrigin: "Hand-crimped batches, 20 days shelf life",
    pairingTags: ["Festivals", "Family platters"],
    bulkAvailable: true,
  },
  {
    slug: "bellam-gavvalu",
    id: "bellam-gavvalu",
    name: "Bellam Gavvalu",
    te: "బెల్లం గవ్వలు",
    category: "pindi-vantalu",
    subType: "sweet",
    veg: "veg",
    allergens: ["Wheat (gluten)", "Milk (ghee)"],
    shortDesc: "Ridged shell-shaped wheat bites coated in dark palm jaggery",
    story:
      "Rolled piece by piece across a ridged wooden board into cowrie shells, fried crisp, and glazed in warm cardamom-scented bellam syrup.",
    image: "/images/bellam-gavvalu-studio.jpg",
    gallery: ["/images/bellam-gavvalu-close.jpg", "/images/bellam-gavvalu.jpg"],
    variants: [
      {
        id: "bellam-gavvalu-250g",
        label: "250 g box",
        unitLabel: "250 g",
        price: 205,
        weightOrMeasure: "250 g",
      },
      {
        id: "bellam-gavvalu-500g",
        label: "500 g box",
        unitLabel: "500 g",
        price: 390,
        weightOrMeasure: "500 g",
      },
      {
        id: "bellam-gavvalu-1kg",
        label: "1 kg box",
        unitLabel: "1 kg",
        price: 750,
        weightOrMeasure: "1 kg",
      },
    ],
    ingredientsOrMaterial: [
      "Wheat and fine semolina dough with ghee",
      "Dark unrefined jaggery syrup",
      "Green cardamom powder",
    ],
    preparationOrCare: "Ready to eat straight from the jar.",
    shelfLifeOrOrigin: "Hand-rolled shells, 30 days shelf life",
    pairingTags: ["Jaggery sweets", "Festive jars"],
    bulkAvailable: true,
  },
  {
    slug: "nuvvula-undalu",
    id: "nuvvula-undalu",
    name: "Nuvvula Undalu",
    te: "నువ్వుల ఉండలు",
    category: "pindi-vantalu",
    subType: "sweet",
    veg: "veg",
    allergens: ["Sesame"],
    shortDesc: "Roasted sesame and unrefined jaggery laddus rolled by hand",
    story:
      "Dry-roasted white and black sesame seeds bound while warm in slow-simmered jaggery syrup with zero refined sugar.",
    image: "/images/nuvvula-undalu-studio.jpg",
    gallery: ["/images/nuvvula-undalu-close.jpg", "/images/nuvvula-undalu.jpg"],
    variants: [
      {
        id: "nuvvula-undalu-250g",
        label: "250 g (8 laddus)",
        unitLabel: "250 g",
        price: 215,
        weightOrMeasure: "250 g",
      },
      {
        id: "nuvvula-undalu-500g",
        label: "500 g (16 laddus)",
        unitLabel: "500 g",
        price: 410,
        weightOrMeasure: "500 g",
      },
      {
        id: "nuvvula-undalu-1kg",
        label: "1 kg box",
        unitLabel: "1 kg",
        price: 790,
        weightOrMeasure: "1 kg",
      },
    ],
    ingredientsOrMaterial: [
      "Toasted white and black sesame seeds (nuvvulu)",
      "Organic Telangana jaggery",
      "Crushed green cardamom",
    ],
    preparationOrCare: "Zero white sugar. Keep sealed at cool room temperature.",
    shelfLifeOrOrigin: "Hand-rolled weekly, 45 days shelf life",
    pairingTags: ["Zero refined sugar", "Bathukamma"],
    bulkAvailable: true,
  },
  {
    slug: "sunnundalu",
    id: "sunnundalu",
    name: "Sunnundalu",
    te: "సున్నుండలు",
    category: "pindi-vantalu",
    subType: "sweet",
    veg: "veg",
    allergens: ["Milk (ghee)"],
    shortDesc: "Slow-roasted urad dal laddus blended with jaggery and desi ghee",
    story:
      "Whole black-gram is roasted until nutty, coarse-milled, and hand-shaped with powdered jaggery and warm cow ghee.",
    image: "/images/sunnundalu-studio.jpg",
    gallery: ["/images/sunnundalu-close.jpg", "/images/sunnundalu.jpg"],
    featured: true,
    variants: [
      {
        id: "sunnundalu-250g",
        label: "250 g (8 laddus)",
        unitLabel: "250 g",
        price: 265,
        weightOrMeasure: "250 g",
      },
      {
        id: "sunnundalu-500g",
        label: "500 g (16 laddus)",
        unitLabel: "500 g",
        price: 510,
        weightOrMeasure: "500 g",
      },
      {
        id: "sunnundalu-1kg",
        label: "1 kg box",
        unitLabel: "1 kg",
        price: 970,
        weightOrMeasure: "1 kg",
      },
    ],
    ingredientsOrMaterial: [
      "Slow-roasted whole urad dal (minapa pappu)",
      "Pure cow ghee",
      "Powdered jaggery and green cardamom",
    ],
    preparationOrCare:
      "Keep sealed at room temperature or refrigerate in warm, humid weather.",
    shelfLifeOrOrigin: "Ghee-bound batches, 35 days shelf life",
    pairingTags: ["Pure ghee", "Wedding return gifts"],
    bulkAvailable: true,
  },
  {
    slug: "ikat-silk-saree",
    id: "ikat-silk-saree",
    name: "Pochampally Ikat Silk Saree",
    te: "పోచంపల్లి పట్టు చీర",
    category: "handlooms",
    subType: "silk",
    colours: ["red"],
    shortDesc: "Handwoven mulberry silk double-ikat saree with gold zari border",
    story:
      "Woven by artisan households in Bhoodan Pochampally, recognized by the UNWTO as one of the world's best tourism villages. Warp and weft yarns are resist-dyed prior to weaving.",
    image: "/images/ikat-silk-saree-studio.jpg",
    gallery: ["/images/ikat-silk-saree-close.jpg", "/images/ikat-silk-saree.jpg"],
    featured: true,
    variants: [
      {
        id: "ikat-silk-saree-std",
        label: "6.2 m saree w/ blouse",
        unitLabel: "saree",
        price: 12500,
        weightOrMeasure: "6.2 m",
      },
      {
        id: "ikat-silk-saree-gift",
        label: "6.2 m in cedar box",
        unitLabel: "saree + box",
        price: 12950,
        weightOrMeasure: "6.2 m + box",
      },
    ],
    ingredientsOrMaterial: [
      "100% mulberry silk warp and weft",
      "Double-ikat resist-dyed diamond motifs",
      "Gold-zari temple border and woven pallu",
    ],
    preparationOrCare:
      "Dry clean only. Store wrapped in unbleached muslin away from sunlight and refold quarterly.",
    shelfLifeOrOrigin: "Bhoodan Pochampally, Yadadri Bhuvanagiri",
    pairingTags: ["Weddings", "Bathukamma", "Heirloom silk"],
    bulkAvailable: false,
  },
  {
    slug: "ikat-cotton-saree",
    id: "ikat-cotton-saree",
    name: "Pochampally Ikat Cotton Saree",
    te: "పోచంపల్లి కాటన్ చీర",
    category: "handlooms",
    subType: "cotton",
    colours: ["yellow", "green"],
    shortDesc: "Breathable handloom cotton ikat in turmeric and leaf green",
    story:
      "Crisp 80s-count Telangana cotton woven for warm afternoons, daily wear, and family pujas with traditional diamond ikat borders.",
    image: "/images/ikat-cotton-saree-studio.jpg",
    gallery: ["/images/ikat-cotton-saree-close.jpg", "/images/ikat-cotton-saree.jpg"],
    featured: true,
    variants: [
      {
        id: "ikat-cotton-saree-55",
        label: "5.5 m saree",
        unitLabel: "saree",
        price: 3200,
        weightOrMeasure: "5.5 m",
      },
      {
        id: "ikat-cotton-saree-62",
        label: "6.2 m w/ blouse piece",
        unitLabel: "saree",
        price: 3550,
        weightOrMeasure: "6.2 m",
      },
    ],
    ingredientsOrMaterial: [
      "100% combed handloom cotton (80s count)",
      "Turmeric and leaf green Pochampally diamond weave",
      "Breathable matte drape",
    ],
    preparationOrCare:
      "Gentle cold handwash separately using mild liquid detergent and dry in shade.",
    shelfLifeOrOrigin: "Handwoven in Bhoodan Pochampally",
    pairingTags: ["Everyday wear", "Office and puja"],
    bulkAvailable: true,
  },
  {
    slug: "gadwal-saree",
    id: "gadwal-saree",
    name: "Gadwal Saree",
    te: "గద్వాల్ చీర",
    category: "handlooms",
    subType: "silk",
    colours: ["yellow", "purple"],
    shortDesc: "Handwoven Gadwal saree with a contrast silk border and pallu",
    story:
      "Woven in Gadwal, Jogulamba Gadwal district, where the body and the contrast silk border are interlocked on the loom by the kuttu technique. A GI-tagged Telangana weave worn for weddings and festivals.",
    image: "/images/gadwal-saree-studio.jpg",
    gallery: ["/images/gadwal-saree-close.jpg"],
    variants: [
      {
        id: "gadwal-saree-sico",
        label: "Silk-cotton (sico) saree",
        unitLabel: "saree",
        price: 7900,
        weightOrMeasure: "6.2 m sico",
      },
      {
        id: "gadwal-saree-silk",
        label: "Pure silk saree",
        unitLabel: "saree",
        price: 17500,
        weightOrMeasure: "6.2 m silk",
      },
    ],
    ingredientsOrMaterial: [
      "Cotton or silk-cotton body with a pure silk border and pallu",
      "Kuttu (interlocked) weave joining body and border",
      "Zari detailing on the border",
    ],
    preparationOrCare:
      "Dry clean the first few times; store folded in muslin and refold every few months.",
    shelfLifeOrOrigin: "Handwoven in Gadwal, Telangana (GI-tagged weave)",
    pairingTags: ["Weddings", "Festivals"],
    bulkAvailable: true,
  },
  {
    slug: "ikat-dupatta",
    id: "ikat-dupatta",
    name: "Ikat Dupatta",
    te: "ఇక్కత్ దుపట్టా",
    category: "handlooms",
    subType: "cotton",
    colours: ["blue", "red"],
    shortDesc: "Double-ikat dupatta in indigo, kumkum, and ivory with tassels",
    story:
      "A 2.5-metre handloom dupatta finished with hand-knotted warp tassels to pair with kurtas, linen outfits, or festive wear.",
    image: "/images/ikat-dupatta-studio.jpg",
    gallery: ["/images/ikat-dupatta-close.jpg", "/images/ikat-dupatta.jpg"],
    featured: true,
    variants: [
      {
        id: "ikat-dupatta-cotton",
        label: "2.5 m handloom cotton",
        unitLabel: "dupatta",
        price: 1350,
        weightOrMeasure: "2.5 m cotton",
      },
      {
        id: "ikat-dupatta-silkcotton",
        label: "2.5 m silk-cotton",
        unitLabel: "dupatta",
        price: 1750,
        weightOrMeasure: "2.5 m silk-cotton",
      },
    ],
    ingredientsOrMaterial: [
      "Double-ikat handloom weave",
      "Indigo navy, off-white, and kumkum red geometric diamonds",
      "Hand-knotted tassel borders",
    ],
    preparationOrCare:
      "First wash cold and separate; gentle handwash thereafter and dry in shade.",
    shelfLifeOrOrigin: "Handwoven in Pochampally weaver cluster",
    pairingTags: ["Gift ready", "Kurta styling"],
    bulkAvailable: true,
  },
  {
    slug: "ikat-fabric",
    id: "ikat-fabric",
    name: "Ikat Fabric",
    te: "ఇక్కత్ బట్ట",
    category: "handlooms",
    subType: "fabric",
    colours: ["red", "yellow"],
    shortDesc: "Handloom Pochampally ikat yardage sold by the metre",
    story:
      "44-inch wide Pochampally handloom ikat cloth cut to order for kurtas, blouses, jackets, and home textiles.",
    image: "/images/ikat-fabric-studio.jpg",
    gallery: ["/images/ikat-fabric-close.jpg", "/images/ikat-fabric.jpg"],
    variants: [
      {
        id: "ikat-fabric-1m",
        label: "1 metre cut",
        unitLabel: "1 m",
        price: 540,
        weightOrMeasure: "1 m",
      },
      {
        id: "ikat-fabric-25m",
        label: "2.5 metre kurta cut",
        unitLabel: "2.5 m",
        price: 1300,
        weightOrMeasure: "2.5 m",
      },
      {
        id: "ikat-fabric-5m",
        label: "5 metre tailoring cut",
        unitLabel: "5 m",
        price: 2500,
        weightOrMeasure: "5 m",
      },
    ],
    ingredientsOrMaterial: [
      "100% handwoven Pochampally cotton ikat",
      "44-inch weaving width",
      "Natural handloom slub texture",
    ],
    preparationOrCare:
      "Pre-soak gently in cold water for 15 minutes before tailoring. Cold wash and shade dry.",
    shelfLifeOrOrigin: "Loom-fresh yardage from Pochampally",
    pairingTags: ["Tailoring", "Blouses and kurtas"],
    bulkAvailable: true,
  },
  {
    slug: "telangana-masala-combo",
    id: "telangana-masala-combo",
    name: "All-4 Dawath Masala Box",
    te: "తెలంగాణ మసాలా కాంబో బాక్స్",
    category: "combos",
    subType: "gift-box",
    veg: "veg",
    allergens: [],
    shortDesc: "Mutton, Chicken, Boti, and Talakaya masalas packed together",
    story:
      "All four stone-ground non-veg masala blends from the Pakka Telangana kitchen packed in one box with preparation notes.",
    image: "/images/telangana-masala-combo-studio.jpg",
    gallery: ["/images/mutton-masala-close.jpg", "/images/chicken-masala-close.jpg"],
    featured: true,
    variants: [
      {
        id: "masala-combo-4x100",
        label: "4 × 100 g box",
        unitLabel: "4-pack",
        price: 520,
        weightOrMeasure: "400 g total",
      },
      {
        id: "masala-combo-4x250",
        label: "4 × 250 g pantry box",
        unitLabel: "4-pack",
        price: 1180,
        weightOrMeasure: "1 kg total",
      },
    ],
    ingredientsOrMaterial: [
      "Mutton Masala, Chicken Masala, Boti Masala, Talakaya Masala",
      "Printed kitchen preparation card",
    ],
    preparationOrCare:
      "Store all four packs sealed away from kitchen steam.",
    shelfLifeOrOrigin: "Stone-ground in Hyderabad, 6 months shelf life",
    pairingTags: ["Housewarming", "Sunday dawath"],
    bulkAvailable: true,
  },
  {
    slug: "panduga-pindi-box",
    id: "panduga-pindi-box",
    name: "Sankranti & Wedding Pindi Box",
    te: "పండుగ పిండి వంటల బాక్స్",
    category: "combos",
    subType: "gift-box",
    veg: "veg",
    allergens: ["Sesame", "Peanut (groundnut oil)", "Milk (butter, ghee)", "Wheat (gluten)"],
    shortDesc: "Sakinalu, Chekkalu, Ariselu, Bellam Gavvalu, and Sunnundalu assortment",
    story:
      "Five Telangana snacks and jaggery sweets packed together in food-grade festival boxes for family visits and wedding return gifts.",
    image: "/images/panduga-pindi-box-studio.jpg",
    gallery: ["/images/ariselu-close.jpg", "/images/sakinalu-close.jpg"],
    variants: [
      {
        id: "pindi-box-125",
        label: "1.25 kg box (5 × 250 g)",
        unitLabel: "1.25 kg",
        price: 990,
        weightOrMeasure: "1.25 kg",
      },
      {
        id: "pindi-box-25",
        label: "2.5 kg box (5 × 500 g)",
        unitLabel: "2.5 kg",
        price: 1890,
        weightOrMeasure: "2.5 kg",
      },
    ],
    ingredientsOrMaterial: [
      "Sakinalu and Chekkalu",
      "Ariselu, Bellam Gavvalu, and Sunnundalu",
    ],
    preparationOrCare:
      "Keep sweet and savoury pouches sealed individually after opening.",
    shelfLifeOrOrigin: "Packed fresh in Hyderabad",
    pairingTags: ["Sankranti", "Wedding return gifts"],
    bulkAvailable: true,
  },
  {
    slug: "telanganam-utsav-hamper",
    id: "telanganam-utsav-hamper",
    name: "The Telangaanam Utsav Trunk",
    te: "తెలంగాణం ఉత్సవ ట్రంక్",
    category: "combos",
    subType: "gift-box",
    veg: "veg",
    allergens: ["Sesame", "Peanut (groundnut oil)", "Milk (ghee)"],
    shortDesc: "Pochampally Ikat Dupatta with the 4-Masala Box and Pindi Vantalu",
    story:
      "Brings together a Pochampally double-ikat cotton dupatta, four stone-ground masalas, and fresh Sakinalu and Ariselu for gifting.",
    image: "/images/telanganam-utsav-hamper-studio.jpg",
    gallery: ["/images/ikat-dupatta-studio.jpg", "/images/ikat-dupatta-close.jpg"],
    variants: [
      {
        id: "utsav-hamper-std",
        label: "Complete gift trunk",
        unitLabel: "trunk",
        price: 2950,
        weightOrMeasure: "1 trunk",
      },
    ],
    ingredientsOrMaterial: [
      "Pochampally double-ikat cotton dupatta (2.5 m)",
      "4-Masala starter box (4 × 100 g)",
      "Sakinalu and Ariselu duo (500 g)",
    ],
    preparationOrCare:
      "Ships packed across India with an optional message card.",
    shelfLifeOrOrigin: "Packed in Hyderabad and dispatched across India",
    pairingTags: ["Diwali and Sankranti", "Weddings"],
    bulkAvailable: true,
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

// Every photo of a product, main photo first, without repeats
// Whether a product can be sent outside India. Fresh sweets (and the gift
// boxes that hold them) don't keep well enough for international transit;
// masalas, savoury pindi vantalu and handlooms travel fine.
const SWEET_BOXES = new Set(["panduga-pindi-box", "telanganam-utsav-hamper"]);
export function isExportable(product: Product): boolean {
  if (typeof product.exportable === "boolean") return product.exportable;
  if (product.subType === "sweet") return false;
  if (product.subType === "gift-box") return !SWEET_BOXES.has(product.id);
  return true;
}

export function productPhotos(product: Product): string[] {
  return [...new Set([product.image, ...(product.gallery ?? [])])];
}

export function getCategoryMeta(id: ProductCategory): CategoryMeta {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

// The masalas, and the box that holds only masalas, show no veg / non-veg
// mark: they are spice blends, so the mark only confuses
export const showsVegMark = (p: Product) =>
  p.veg !== undefined && p.category !== "masalas" && p.slug !== "telangana-masala-combo";
