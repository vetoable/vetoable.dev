/* Vetoable site: the two values the owner fills in before launch.
   Everything else on the site works without them. Do not put secrets here: this file is public.

   formEndpoint     The https address a form service or a serverless function gives you.
                    While it is empty or the bracketed text below, the Pro form opens a prefilled
                    email to hello@vetoable.dev instead, and the page says so.
   analyticsToken   The site token of Cloudflare Web Analytics (Cloudflare dashboard > Web Analytics > your site).
                    While it is empty or the bracketed text below, no counter script is loaded and
                    the page makes no request to any other server. */
window.VETOABLE_SITE = {
  formEndpoint: "[FORM ENDPOINT URL]",
  analyticsToken: "[CLOUDFLARE ANALYTICS TOKEN]"
};
