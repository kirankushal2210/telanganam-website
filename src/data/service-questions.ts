import { SITE_CONFIG } from "@/data/config";

/* Questions and answers at the foot of each service page. Every answer
   repeats what the site already says (packages in data/services.ts, booking
   steps, FAQ). Prices, advance payment and notice are left out until the
   business gives them; cancellation shows once it is filled in. */

export interface ServiceQuestion {
  q: string;
  a: string;
}

const PAY_TO_ENQUIRE: ServiceQuestion = {
  q: "Do I pay anything to enquire?",
  a: "No. Enquiring is free and needs no advance. You get a reference number straight away, and our team calls you to plan the details.",
};

const cancellation = (): ServiceQuestion[] =>
  SITE_CONFIG.policies.eventCancellation
    ? [{ q: "What if I need to cancel?", a: SITE_CONFIG.policies.eventCancellation }]
    : [];

export const eventQuestions = (): ServiceQuestion[] => [
  {
    q: "Can I book food and artists together?",
    a: "Yes. Send one enquiry with your date and number of guests, and we’ll put together catering, a festival or artists for you.",
  },
  {
    q: "How early should we book?",
    a: "Tell us your date as early as you can. Send an enquiry and our team will confirm whether we’re free.",
  },
  { q: "Where do you work?", a: "We do catering and events across Hyderabad and Telangana." },
  PAY_TO_ENQUIRE,
  ...cancellation(),
];

export const cateringQuestions = (): ServiceQuestion[] => [
  {
    q: "How many guests do you cater for?",
    a: "Home dawaths start at 25 guests. Weddings and functions run from 100 to 1,500+ guests, and corporate events and thalis from 30 to 500+.",
  },
  {
    q: "Can you just deliver the food?",
    a: "Yes, for home dawaths and office meals. We deliver hot food from SR Nagar and Kompally, or packed thalis for offices. Choose “Delivery only” in the enquiry form.",
  },
  {
    q: "Can we have both veg and non-veg?",
    a: "Yes. Put the number of veg and non-veg guests in the enquiry form, and we’ll plan the menu around them.",
  },
  { q: "Where do you cater?", a: "Across Hyderabad and Telangana. Tell us the area or venue in your enquiry." },
  PAY_TO_ENQUIRE,
  ...cancellation(),
];

export const festivalQuestions = (): ServiceQuestion[] => [
  {
    q: "What do you arrange for a Maisamma or Yellamma festival?",
    a: "The festival menu, the cooks and the serving. Maisamma festivals also come with dappu and mango-marigold toranam decor.",
  },
  {
    q: "Will you follow our family’s customs?",
    a: "Yes, we plan the festival around them. Tell us your customs in the enquiry or on the call.",
  },
  {
    q: "Can we add folk artists?",
    a: "Yes. For a Yellamma festival you can add Oggu katha, folk singers and dappu. Dappu groups and singers can also be booked for weddings, sangeets and company days.",
  },
  PAY_TO_ENQUIRE,
  ...cancellation(),
];

export const artistQuestions = (): ServiceQuestion[] => [
  {
    q: "How do I book an artist?",
    a: "Pick an artist and send an enquiry with your date and area. We confirm the date and the fee with you.",
  },
  {
    q: "Not sure which artist to choose?",
    a: "Send an enquiry and tell us the occasion. We’ll suggest performers.",
  },
  {
    q: "Can artists come along with your catering?",
    a: "Yes. Folk music and a dappu ensemble can be added to corporate catering and to festivals.",
  },
  PAY_TO_ENQUIRE,
  ...cancellation(),
];
