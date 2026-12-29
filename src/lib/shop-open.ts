/* Whether the shop takes orders (server only). Closed unless SHOP_OPEN is 1 in
   the server's settings (Vercel > Settings > Environment Variables, then
   redeploy). While closed, products can be looked at but every order is
   refused here, and GET /api/stock tells the pages to say "Opening soon". */
export function shopOpen(): boolean {
  return process.env.SHOP_OPEN === "1";
}
