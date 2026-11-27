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
