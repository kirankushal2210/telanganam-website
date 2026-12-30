/* Headers for an answer that is the same for every visitor. Vercel's shared
   cache keeps it for `fresh` seconds, then goes on handing out the last answer
   for up to `stale` more while it fetches a new one, so a crowd neither waits
   nor floods the database. The browser must not do the same: told
   stale-while-revalidate in Cache-Control, it shows a customer's own old copy
   first, such as a sold-out size as still in stock. So that part goes in the
   header only Vercel reads. */
export const sharedAnswer = (fresh: number, stale: number) => ({
  "Cache-Control": "public, max-age=0, must-revalidate",
  "Vercel-CDN-Cache-Control": `max-age=${fresh}, stale-while-revalidate=${stale}`,
});
