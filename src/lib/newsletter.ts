/* Joining the email list, from the footer and the welcome offer */

export type JoinResult = { ok: true; already: boolean } | { ok: false; error: string };

// website: the hidden field only bots fill in
export async function joinNewsletter(email: string, website: string): Promise<JoinResult> {
  try {
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, website }),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { ok: boolean; status?: string; error?: string };
    if (!data.ok) return { ok: false, error: data.error ?? "Something went wrong. Please try again." };
    noteJoined();
    return { ok: true, already: data.status === "already" };
  } catch {
    return { ok: false, error: "We couldn't reach the server. Please try again in a moment." };
  }
}

// The welcome offer is shown once: again 30 days after it was closed, and
// never to someone who has joined
const KEY = "telanganam_welcome_v1";
const AGAIN_AFTER = 30 * 24 * 3_600_000;

function write(value: string) {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {}
}
export const noteJoined = () => write("joined");
export function noteClosed(now = Date.now()) {
  if (window.localStorage.getItem(KEY) !== "joined") write(String(now));
}

export function offerDue(saved: string | null, now = Date.now()): boolean {
  if (saved === null) return true;
  return saved !== "joined" && !(now - Number(saved) < AGAIN_AFTER);
}
export function welcomeDue(): boolean {
  try {
    return offerDue(window.localStorage.getItem(KEY));
  } catch {
    // Nothing can be remembered here, so it would come back on every page
    return false;
  }
}

// Only where people look around: never while paying, tracking an order or
// signing in, and never in Admin
const SHOWN_ON = /^\/(shop|food|handlooms|gifts|events|about)(\/|$)/;
export const offerShownOn = (path: string) => path === "/" || SHOWN_ON.test(path);
