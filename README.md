# superexcited.com

Super Excited. A lifestyle company. Plain HTML, CSS and JavaScript; no build step.

Run it locally, then open http://localhost:4173:

```bash
python3 -m http.server 4173 --directory public
```

| File | What it is |
|---|---|
| `public/products.js` | Every product, price and size. **All placeholders until launch.** |
| `public/img/` | One transparent 1000×1000 image per product, named after its `id` |
| `public/` | The site. Only this folder is published. |
| `wrangler.jsonc` | Cloudflare settings |
| `tools/` | Draws the concept product images: `node tools/render.mjs` (needs Chrome) |

To use a real product photo, cut out the background and save it over the matching file in `public/img/`.

## Not done yet

- Checkout. The bag works, but the checkout button is off.
- Domain. superexcited.com still points to a switched-off Shopify store (checked December 25, 2026).

## Publish a change

Live at https://superexcited.acificlabs.workers.dev (Cloudflare Workers, Acific Labs account).

```bash
npx wrangler deploy
```

## Pointing superexcited.com here

1. Cloudflare dashboard: add the site superexcited.com on the free plan and let it import the DNS records.
2. Check the five Google MX records and the TXT record came across, or email stops.
3. GoDaddy: replace ns1/ns2.mediatemple.net with the two nameservers Cloudflare gives you.
4. Once Cloudflare says the domain is active, delete its imported Shopify A and www records, add these routes to `wrangler.jsonc` and deploy:

```jsonc
"routes": [
  { "pattern": "superexcited.com", "custom_domain": true },
  { "pattern": "www.superexcited.com", "custom_domain": true }
]
```
