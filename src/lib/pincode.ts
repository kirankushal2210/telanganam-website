// PIN code lookup used by checkout (answered by src/app/api/pincode)

export type PincodeResult =
  | { status: "found"; city: string; state: string; cities: string[]; areas: string[] }
  | { status: "not-found" }
  | { status: "unavailable" };

export async function lookupPincode(
  pin: string,
  signal?: AbortSignal,
): Promise<PincodeResult> {
  try {
    const res = await fetch(`/api/pincode?pin=${encodeURIComponent(pin)}`, { signal });
    const body = (await res.json()) as PincodeResult;
    return body && typeof body.status === "string" ? body : { status: "unavailable" };
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    return { status: "unavailable" };
  }
}

// States and union territories for the State dropdown, in India Post's spelling
export const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

/* Backup for when India Post doesn't answer: the state from the first three
   digits of the PIN (India Post's postal circles). Only ranges that belong
   to a single state are listed; a prefix shared by two states or territories
   (e.g. 160 Chandigarh/Mohali, 396 Gujarat/Daman, 605 Puducherry/Tamil Nadu,
   813 Bihar/Jharkhand) returns null so the shopper chooses. */
const PIN_PREFIX_STATES: [from: number, to: number, state: (typeof INDIAN_STATES)[number]][] = [
  [110, 110, "Delhi"],
  [121, 136, "Haryana"],
  [140, 159, "Punjab"],
  [171, 177, "Himachal Pradesh"],
  [180, 193, "Jammu and Kashmir"],
  [194, 194, "Ladakh"],
  [201, 243, "Uttar Pradesh"],
  [245, 245, "Uttar Pradesh"],
  [246, 249, "Uttarakhand"],
  [250, 261, "Uttar Pradesh"],
  [262, 263, "Uttarakhand"],
  [271, 285, "Uttar Pradesh"],
  [301, 345, "Rajasthan"],
  [360, 395, "Gujarat"],
  [400, 402, "Maharashtra"],
  [403, 403, "Goa"],
  [404, 445, "Maharashtra"],
  [450, 488, "Madhya Pradesh"],
  [490, 497, "Chhattisgarh"],
  [500, 509, "Telangana"],
  [515, 535, "Andhra Pradesh"],
  [560, 591, "Karnataka"],
  [600, 604, "Tamil Nadu"],
  [606, 608, "Tamil Nadu"],
  [610, 643, "Tamil Nadu"],
  [670, 695, "Kerala"],
  [700, 736, "West Bengal"],
  [737, 737, "Sikkim"],
  [738, 743, "West Bengal"],
  [744, 744, "Andaman and Nicobar Islands"],
  [751, 770, "Odisha"],
  [781, 788, "Assam"],
  [790, 792, "Arunachal Pradesh"],
  [793, 794, "Meghalaya"],
  [795, 795, "Manipur"],
  [796, 796, "Mizoram"],
  [797, 798, "Nagaland"],
  [799, 799, "Tripura"],
  [800, 812, "Bihar"],
  [814, 816, "Jharkhand"],
  [817, 821, "Bihar"],
  [822, 822, "Jharkhand"],
  [823, 824, "Bihar"],
  [825, 835, "Jharkhand"],
  [841, 855, "Bihar"],
];

export function stateFromPin(pin: string): (typeof INDIAN_STATES)[number] | null {
  if (!/^[1-9]\d{5}$/.test(pin)) return null;
  const prefix = Number(pin.slice(0, 3));
  return PIN_PREFIX_STATES.find(([from, to]) => prefix >= from && prefix <= to)?.[2] ?? null;
}
