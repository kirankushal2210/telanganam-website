export interface ProofStat {
  value: string;
  label: string;
}

export interface CateringDish {
  name: string;
  te: string;
  course: "Rice & Breads" | "Signature Curries" | "Sides & Pindi";
  dietary: "Veg" | "Non-Veg";
  signature?: boolean;
}

export interface CateringTier {
  id: string;
  name: string;
  te: string;
  guestsRange: string;
  servingStyle: string;
  summary: string;
  highlights: string[];
  serviceOption: string;
}

export interface EventPackage {
  id: string;
  title: string;
  te: string;
  category: "Festival" | "Cultural Night" | "Live Station";
  summary: string;
  includes: string[];
  serviceOption: string;
}

export interface FamilyBrand {
  id: string;
  name: string;
  te: string;
  role: string;
  description: string;
  details: string[];
  href?: string;
  linkLabel?: string;
}

export const PROOF_STATS: ProofStat[] = [
  {
    value: "31 Oct 2025",
    label: "Pakka Telangana opened its doors",
  },
  {
    value: "2 outlets",
    label: "SR Nagar and Kompally, Hyderabad",
  },
  {
    value: "~300 artists",
    label: "on the Telangana Dhaba stage in 3 months",
  },
  {
    value: "Stone-ground",
    label: "masalas made in our own kitchen",
  },
];

export const CATERING_DISHES: CateringDish[] = [
  {
    name: "Bagara annam",
    te: "బగారా అన్నం",
    course: "Rice & Breads",
    dietary: "Veg",
    signature: true,
  },
  {
    name: "Jonna rotte",
    te: "జొన్న రొట్టె",
    course: "Rice & Breads",
    dietary: "Veg",
    signature: true,
  },
  {
    name: "Mutton curry",
    te: "మటన్ కూర",
    course: "Signature Curries",
    dietary: "Non-Veg",
    signature: true,
  },
  {
    name: "Natukodi pulusu",
    te: "నాటుకోడి పులుసు",
    course: "Signature Curries",
    dietary: "Non-Veg",
    signature: true,
  },
  {
    name: "Mutton dalcha",
    te: "మటన్ దాల్చా",
    course: "Signature Curries",
    dietary: "Non-Veg",
    signature: true,
  },
  {
    name: "Talakaya kura",
    te: "తలకాయ కూర",
    course: "Signature Curries",
    dietary: "Non-Veg",
    signature: true,
  },
  {
    name: "Boti curry",
    te: "బోటీ కూర",
    course: "Signature Curries",
    dietary: "Non-Veg",
  },
  {
    name: "Chicken fry",
    te: "చికెన్ ఫ్రై",
    course: "Signature Curries",
    dietary: "Non-Veg",
    signature: true,
  },
  {
    name: "Billala pulusu",
    te: "బిల్లల పులుసు",
    course: "Signature Curries",
    dietary: "Veg",
    signature: true,
  },
  {
    name: "Pachi pulusu",
    te: "పచ్చి పులుసు",
    course: "Sides & Pindi",
    dietary: "Veg",
  },
  {
    name: "Sarva pindi",
    te: "సర్వ పిండి",
    course: "Sides & Pindi",
    dietary: "Veg",
  },
  {
    name: "Sakinalu & Ariselu",
    te: "సకినాలు, అరిసెలు",
    course: "Sides & Pindi",
    dietary: "Veg",
    signature: true,
  },
];

export const CATERING_TIERS: CateringTier[] = [
  {
    id: "dawath-home",
    name: "Dawath at home",
    te: "ఇంట్ల దావత్",
    guestsRange: "25–80 guests",
    servingStyle: "In-home kitchen crew or hot handi delivery",
    summary:
      "Family lunches, housewarmings, and home dawaths cooked with Pakka Telangana kitchen standards.",
    highlights: [
      "Cooks at your home or hot delivery from SR Nagar and Kompally",
      "Istharaku leaf-plate service available on request",
      "Custom veg and non-veg menu pairing",
    ],
    serviceOption: "Dawath at home",
  },
  {
    id: "family-function",
    name: "Weddings & functions",
    te: "పెళ్లిళ్లు, శుభకార్యాలు",
    guestsRange: "100–1,500+ guests",
    servingStyle: "Traditional istharaku seating or buffet",
    summary:
      "Wedding feasts, engagements, and colony events run by a dedicated kitchen and hospitality crew.",
    highlights: [
      "Floor-seated istharaku pangati or buffet setup",
      "Optional Neera and Padi live counters",
      "Bulk sakinalu and pindi vantalu return-gift boxes",
    ],
    serviceOption: "Telangana catering",
  },
  {
    id: "corporate-thali",
    name: "Corporate events & thalis",
    te: "ఆఫీస్ ఈవెంట్లు, థాలీలు",
    guestsRange: "30–500+ guests",
    servingStyle: "Packed Telangana thalis or office buffet",
    summary:
      "Telangana Formation Day, Sankranti, Bathukamma, and team lunches delivered across Hyderabad.",
    highlights: [
      "Individual Bagara-Mutton, Natukodi, or Veg Telangana thalis",
      "Optional folk music and dappu ensemble for campus events",
      "Direct dispatch from our Hyderabad kitchens",
    ],
    serviceOption: "Telangana catering",
  },
];

export const EVENT_PACKAGES: EventPackage[] = [
  {
    id: "maisamma-panduga",
    title: "Maisamma festival",
    te: "మైసమ్మ పండుగ",
    category: "Festival",
    summary:
      "End-to-end festival arrangements for a family or colony covering menu, cooks, serving, and dappu artists.",
    includes: [
      "Traditional festival menu and kitchen crew",
      "Istharaku service and ritual-aware event flow",
      "Dappu percussion and mango-marigold toranam decor",
    ],
    serviceOption: "Maisamma / Yellamma festival",
  },
  {
    id: "yellamma-panduga",
    title: "Yellamma festival",
    te: "ఎల్లమ్మ పండుగ",
    category: "Festival",
    summary:
      "Traditional food and celebration arrangements planned in line with your family customs.",
    includes: [
      "Dedicated cooks following home-style standards",
      "Custom veg and non-veg family feast service",
      "Optional oggu katha, folk singers, and dappu",
    ],
    serviceOption: "Maisamma / Yellamma festival",
  },
  {
    id: "cultural-nights",
    title: "Dappu & folk nights",
    te: "డప్పు, జానపద రాత్రులు",
    category: "Cultural Night",
    summary:
      "Drawn from the roughly 300 folk artists who performed on the Telangana Dhaba stage in its first three months. Book dappu groups, singers, and manchalu seating.",
    includes: [
      "Folk singers, dappu drummers, and traditional dancers",
      "Manchalu seating, lanterns, and courtyard setup",
      "Sized for weddings, sangeets, and company days",
    ],
    serviceOption: "Cultural event",
  },
  {
    id: "festival-communities",
    title: "Bathukamma, Bonalu & Sankranti",
    te: "బతుకమ్మ, బోనాలు, సంక్రాంతి",
    category: "Cultural Night",
    summary:
      "Community, apartment, and campus festival programs pairing folk music, pindi vantalu, and catering.",
    includes: [
      "Folk music and dappu welcome",
      "Fresh sakinalu, ariselu, and pindi vantalu counters",
      "Full catering or snack-stall staffing",
    ],
    serviceOption: "Cultural event",
  },
  {
    id: "neera-station",
    title: "Neera station",
    te: "నీరా స్టేషన్",
    category: "Live Station",
    summary:
      "Chilled fresh neera poured live in earthen vessels at weddings, festivals, and morning gatherings.",
    includes: [
      "Hygienic chilled serving in traditional vessels",
      "Dedicated counter and uniformed server",
      "Sized for 100 to 1,000+ pours",
    ],
    serviceOption: "Neera / Padi station",
  },
  {
    id: "padi-station",
    title: "Padi station",
    te: "పాడి స్టేషన్",
    category: "Live Station",
    summary:
      "Live traditional counter cooked and served fresh on site by our hospitality team.",
    includes: [
      "Fresh preparation and live plating",
      "Earthen and brass counter presentation",
      "Standalone counter or catering add-on",
    ],
    serviceOption: "Neera / Padi station",
  },
];

export interface Artist {
  id: string;
  name: string;
  te: string;
  art: string;
  summary: string;
  suits: string[];
  image: string;
  // true until the real artist's name, photo and details are filled in
  sample: boolean;
}

// Artists and troupes on the Book an artist page. These are SAMPLE listings
// until the business sends the real names, photos and details.
export const ARTISTS: Artist[] = [
  {
    id: "dappu-ensemble",
    name: "Dappu ensemble",
    te: "డప్పు బృందం",
    art: "Dappu percussion",
    summary: "A troupe of dappu drummers for processions, Bonalu and wedding baraats.",
    suits: ["Weddings", "Festivals", "Processions"],
    image: "/images/artist-dappu-live.jpg",
    sample: true,
  },
  {
    id: "oggu-katha",
    name: "Oggu katha troupe",
    te: "ఒగ్గు కథ",
    art: "Oggu katha storytelling",
    summary: "Traditional storytelling with the oggu drum, sung in Telangana Telugu.",
    suits: ["Festivals", "Cultural nights"],
    image: "/images/artist-oggu-katha-live.jpg",
    sample: true,
  },
  {
    id: "folk-singers",
    name: "Telangana folk singers",
    te: "జానపద గాయకులు",
    art: "Folk songs",
    summary: "Folk and Bathukamma songs with live dappu and dolak, for evenings and stage shows.",
    suits: ["Weddings", "Corporate events", "Cultural nights"],
    image: "/images/artist-folk-singers-live.jpg",
    sample: true,
  },
  {
    id: "burra-katha",
    name: "Burra katha artists",
    te: "బుర్ర కథ",
    art: "Burra katha",
    summary: "A three-artist narrative performance with tambura and burra drums.",
    suits: ["Cultural nights", "Schools and colleges"],
    image: "/images/artist-burra-katha-live.jpg",
    sample: true,
  },
];

export const BOOKING_SERVICES = [
  "Telangana catering",
  "Dawath at home",
  "Corporate event",
  "Cultural event",
  "Maisamma / Yellamma festival",
  "Folk performance",
  "Neera / Padi station",
  "Pindi vantalu (festival / bulk order)",
  "Pochampally handlooms",
  "Other enquiry",
] as const;

// Enquiries for these ask the food questions: delivery or full service, and
// how many guests eat veg and non-veg
export const FOOD_SERVICES: readonly string[] = [
  "Telangana catering",
  "Dawath at home",
  "Corporate event",
  "Cultural event",
  "Maisamma / Yellamma festival",
];

export const FOOD_SERVICE_CHOICES = ["Delivery only", "We set up and serve"] as const;

// The serving styles that fit each choice; with no choice made, all of them
export const SERVING_STYLES = [
  { name: "Traditional istharaku floor seating", fits: "We set up and serve" },
  { name: "Buffet setup", fits: "We set up and serve" },
  { name: "Hot handis you serve yourself", fits: "Delivery only" },
  { name: "Packed corporate or home thalis", fits: "Delivery only" },
  { name: "Live station or artists only", fits: "We set up and serve" },
] as const;

export const servingStylesFor = (choice: string) =>
  SERVING_STYLES.filter((s) => !choice || s.fits === choice).map((s) => s.name as string);

export const FAMILY_BRANDS: FamilyBrand[] = [
  {
    id: "pakka-telangana",
    name: "Pakka Telangana",
    te: "పక్కా తెలంగాణ",
    role: "Home-style restaurants, open since 31 Oct 2025",
    description:
      "Kitchens in SR Nagar and Kompally, Hyderabad. Direct delivery only with stone-ground masalas, in-house ginger-garlic paste, and fresh morning mutton.",
    details: [
      "SR Nagar and Kompally outlets in Hyderabad",
      "Direct restaurant ordering without aggregator markups",
    ],
    href: "https://pakkatelangana.in",
    linkLabel: "Visit pakkatelangana.in",
  },
  {
    id: "telangana-dhaba",
    name: "Telangana Dhaba",
    te: "తెలంగాణ దాబా",
    role: "Manchalu, rooftop & cultural stage",
    description:
      "Open-air charpai manchalu seating and a live folk stage that hosted roughly 300 Telangana singers, dappu performers, and artists in three months.",
    details: [
      "~300 folk artists hosted in 3 months",
      "Manchalu courtyard and live cultural nights",
    ],
  },
  {
    id: "telanganam",
    name: "Telangaanam",
    te: "తెలంగాణం",
    role: "D2C pantry, handlooms & celebrations",
    description:
      "Stone-ground masalas, small-batch pindi vantalu, Pochampally ikat handlooms, Telangana catering, festivals, folk artists, and live stations under one roof.",
    details: [
      "Pan-India shipping for Masalas, Pindi Vantalu, and Ikat",
      "Hyderabad and Telangana-wide catering and events",
    ],
  },
];
