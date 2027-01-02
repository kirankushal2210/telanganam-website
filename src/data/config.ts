export const SITE_CONFIG = {
  brandName: "Telangaanam",
  brandTelugu: "తెలంగాణం",
  tagline: "Everything Telangana, in one place.",
  taglineTelugu: "తెలంగాణ అంతా, ఒక్క చోట",
  // WhatsApp number with country code, digits only, e.g. "919876543210"
  whatsapp: "",
  // Phone number for Call links, e.g. "+919876543210"
  phone: "",
  // Social pages, as full addresses, e.g. "https://www.instagram.com/yourname".
  // The footer shows both marks; each becomes a link once it is filled in.
  instagram: "https://www.instagram.com/telanganambytd",
  facebook: "",
  // Customer support email, e.g. "hello@telangaanam.com"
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

  /* Checkout and order rules (see "Telangaanam Cart and Checkout Logic").
     Suggested defaults until the business confirms them. */
  // Hours an order may wait for payment before it is cancelled and its
  // stock goes back (manual UPI links; becomes minutes with Razorpay)
  paymentWindowHours: 24,
  // The "Get 10% off" pop-up: asks for an email address, gives this code.
  // The code's own rules are in src/lib/pricing.ts
  welcomeOffer: { enabled: true, code: "WELCOME10", delaySeconds: 8 },
  // Card and bank fields on our own payment page (Razorpay Custom Checkout).
  // false: customers fill them in inside Razorpay's window instead
  cardFieldsOnPage: true,
  // Cash on delivery, within India. maxOrder: the largest total it is offered
  // for, in rupees (null: any)
  cashOnDelivery: { enabled: true, maxOrder: null as number | null },
  // Most of one size in one order; more goes to a bulk enquiry
  maxQtyPerLine: 25,
  // Food is not sold with fewer days than this left before best-before
  minShelfDaysLeft: { "spice-blend": 30, savoury: 10, sweet: 7, "gift-box": 7 },
  // GST: orders delivered in this state pay CGST + SGST, others IGST
  sellerState: "Telangana",

  /* Food licence and pack details, shown on food product pages and in the
     footer. Blank = left out; Admin > Dashboard lists it. Fill in before going live. */
  // FSSAI licence or registration number, 14 digits, e.g. "13624011000123"
  fssai: "",
  // Country of origin shown on every listing (Legal Metrology rules)
  countryOfOrigin: "India",

  /* Orders from outside India. Everything is priced and charged in rupees;
     the "≈" amounts beside prices are only a guide for overseas visitors. */
  international: {
    // false hides the country choice at checkout and the currency picker
    enabled: true,
    // Delivery charge outside India, in rupees. null = no courier rate yet,
    // so the charge is confirmed on WhatsApp before dispatch and is not
    // part of the checkout total.
    shipping: null as number | null,
    // Countries we take orders from, besides India (ISO code, name, and the
    // currency shown beside rupee prices). Add or remove lines freely.
    countries: [
      { code: "AE", name: "United Arab Emirates", currency: "AED" },
      { code: "SA", name: "Saudi Arabia", currency: "SAR" },
      { code: "QA", name: "Qatar", currency: "QAR" },
      { code: "KW", name: "Kuwait", currency: "KWD" },
      { code: "OM", name: "Oman", currency: "OMR" },
      { code: "BH", name: "Bahrain", currency: "BHD" },
      { code: "US", name: "United States", currency: "USD" },
      { code: "CA", name: "Canada", currency: "CAD" },
      { code: "GB", name: "United Kingdom", currency: "GBP" },
      { code: "IE", name: "Ireland", currency: "EUR" },
      { code: "DE", name: "Germany", currency: "EUR" },
      { code: "NL", name: "Netherlands", currency: "EUR" },
      { code: "AU", name: "Australia", currency: "AUD" },
      { code: "NZ", name: "New Zealand", currency: "NZD" },
      { code: "SG", name: "Singapore", currency: "SGD" },
      { code: "MY", name: "Malaysia", currency: "MYR" },
    ],
    // One rupee in each currency, for the "≈" amounts only. Indicative
    // values to be checked and updated now and then; set ratesUpdated when
    // you do, so the site can say how fresh they are.
    rates: {
      USD: 0.0113,
      EUR: 0.0100,
      GBP: 0.0087,
      AED: 0.0415,
      SAR: 0.0424,
      QAR: 0.0411,
      KWD: 0.00347,
      OMR: 0.00435,
      BHD: 0.00426,
      AUD: 0.0175,
      CAD: 0.0158,
      SGD: 0.0149,
      NZD: 0.0196,
      MYR: 0.0488,
    } as Record<string, number>,
    // e.g. "1 December 2026"; blank = the rates have not been checked yet
    ratesUpdated: "",
  },

  /* Business details for the policy pages and product listings. Blank =
     left out of the page and listed in Admin > Dashboard; fill these in before going live.
     "name" and "registeredAddress" are also shown as the manufacturer /
     packer on every product page. */
  legal: {
    // As on PAN and GST, e.g. "Pakka Telangana Foods Private Limited"
    name: "",
    // Proprietorship, partnership, LLP or private limited company
    type: "",
    registeredAddress: "",
    // 15-character GST number, printed on every tax invoice
    gstin: "",
    // Person who answers privacy questions and complaints
    grievanceOfficer: { name: "", designation: "", email: "", phone: "" },
    // Courts for disputes, e.g. "the courts at Hyderabad, Telangana"
    jurisdiction: "",
  },
  /* Shop policies (Terms, Shipping, Refund and cancellation, Contact).
     Blank = left out of the page; never guessed. */
  policies: {
    lastUpdated: "1 December 2026",
    // e.g. "within 2 working days of payment" (no speed is promised until set)
    dispatchTime: "",
    // e.g. "within 5–7 working days"
    refundTime: "",
    // e.g. "within 48 hours of delivery"
    damageReportWindow: "",
    // Cancellation terms for catering, festivals and artist bookings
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
