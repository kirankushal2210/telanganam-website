import { SITE_CONFIG } from "@/data/config";

/* Business details that are still blank in data/config.ts. Shoppers never
   see a gap: the line is left out of the page. Admin > Dashboard shows this
   list, because several must be on the site by law before orders are taken. */
export function missingDetails(): { label: string; why: string }[] {
  const c = SITE_CONFIG;
  const rows: [string, string, string][] = [
    [c.fssai, "FSSAI licence number", "Required on every food listing"],
    [c.legal.name, "Legal business name", "Required on product pages, policies and invoices"],
    [c.legal.registeredAddress, "Registered address", "Required on product pages, policies and invoices"],
    [c.legal.gstin, "GSTIN", "Required on tax invoices"],
    [c.legal.grievanceOfficer.name, "Grievance officer (name, email, phone)", "Required for an online shop"],
    [c.whatsapp, "WhatsApp number", "Customers cannot message you without it"],
    [c.phone, "Phone number", "Required consumer-care contact"],
    [c.email, "Support email", "Required consumer-care contact"],
    [c.policies.supportHours, "Support hours", "Shown on Contact"],
    [c.policies.dispatchTime, "Dispatch time", "Shown on Shipping"],
    [c.policies.refundTime, "Refund time", "Shown on Refunds"],
    [c.policies.damageReportWindow, "Time limit for reporting damage", "Shown on Shipping"],
    [c.policies.eventCancellation, "Event cancellation terms", "Shown on Terms and Refunds"],
    [c.policies.returnWindowConfirmed ? "yes" : "", `Return window (now ${c.returnWindowDays} days)`, "Needs your confirmation"],
    [c.legal.jurisdiction, "Courts for disputes", "Shown on Terms"],
  ];
  return rows.filter(([value]) => !value).map(([, label, why]) => ({ label, why }));
}
