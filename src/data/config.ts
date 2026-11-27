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
} as const;
