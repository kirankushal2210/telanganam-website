export const SITE_CONFIG = {
  brandName: "Telanganam",
  brandTelugu: "తెలంగాణం",
  tagline: "Everything Telangana, in one place.",
  taglineTelugu: "తెలంగాణ అంతా, ఒక్క చోట",
  // WhatsApp number with country code, digits only, e.g. "919876543210"
  whatsapp: "",
  // Phone number for Call links, e.g. "+919876543210"
  phone: "",
  // Instagram page URL
  instagram: "",
  // Customer support email, e.g. "hello@telanganam.in"
  email: "",
  // City & studio details
  location: "SR Nagar & Kompally, Hyderabad, Telangana",
  // true while photos in public/images are illustrative AI placeholders;
  // set to false once studio photography is uploaded.
  illustrativePhotos: true,
  // Toggle starter INR prices vs "Price on WhatsApp" across the storefront
  showStarterPrices: true,
  // Delivery thresholds (INR)
  freeDeliveryThresholdHyderabad: 999,
  freeDeliveryThresholdIndia: 1999,
  standardDeliveryHyderabad: 79,
  standardDeliveryIndia: 149,
  // Days after delivery a handloom can be returned. Placeholder until the
  // business confirms it; used by order tracking and the returns policy.
  returnWindowDays: 7,

  /* Checkout and order rules (see "Telanganam Cart and Checkout Logic").
     Suggested defaults until the business confirms them. */
  // Hours an order may wait for payment before it is cancelled and its
  // stock goes back (manual UPI links; becomes minutes with Razorpay)
  paymentWindowHours: 24,
  // Most of one size in one order; more goes to a bulk enquiry
  maxQtyPerLine: 25,
  // Food is not sold with fewer days than this left before best-before
  minShelfDaysLeft: { "spice-blend": 30, savoury: 10, sweet: 7, "gift-box": 7 },
  // GST: orders delivered in this state pay CGST + SGST, others IGST
  sellerState: "Telangana",

  /* Business details for the policy pages. Blank = shown as "to be
     confirmed" on the page; fill these in before the policies go live. */
  legal: {
    // As on PAN and GST, e.g. "Pakka Telangana Foods Private Limited"
    name: "",
    // Proprietorship, partnership, LLP or private limited company
    type: "",
    registeredAddress: "",
    // Person who answers privacy questions and complaints
    grievanceOfficer: { name: "", designation: "", email: "", phone: "" },
    // Courts for disputes, e.g. "the courts at Hyderabad, Telangana"
    jurisdiction: "",
  },
  /* Shop policies (Terms, Shipping, Refund and cancellation, Contact).
     Blank = shown on the page as "to be confirmed"; never guessed. */
  policies: {
    lastUpdated: "1 December 2026",
    // e.g. "within 2 working days of payment" (no speed is promised until set)
    dispatchTime: "",
    // e.g. "within 5–7 working days"
    refundTime: "",
    // e.g. "within 48 hours of delivery"
    damageReportWindow: "",
    // Cancellation terms for catering, pandugas and artist bookings
    eventCancellation: "",
    // e.g. "Monday to Saturday, 10 am to 7 pm"
    supportHours: "",
    // Set to true once the business confirms returnWindowDays above
    returnWindowConfirmed: false,
  },
  privacy: {
    lastUpdated: "30 November 2026",
    // Years order records are kept (GST law needs about 6–7)
    orderRecordYears: 8,
    // Years an enquiry that never became an order is kept
    enquiryYears: 1,
    minimumAge: 18,
  },
} as const;
