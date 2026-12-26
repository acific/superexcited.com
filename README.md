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
| `tools/` | The first, illustrated product images. No longer used: current images are Blender cloth renders made outside this repo. |

To use a real product photo, cut out the background and save it over the matching file in `public/img/`.

## Not done yet

- Checkout. The bag works, but the checkout button is off.

## Publish a change

Live at https://superexcited.com, and https://superexcited.acificlabs.workers.dev (Cloudflare Workers, Acific Labs account).

```bash
npx wrangler deploy
```

## Domain

- Registered at GoDaddy. Since December 25, 2026 its DNS is on Cloudflare (braelyn and kip.ns.cloudflare.com), so change DNS there, not at GoDaddy.
- The five Google MX records run the domain's email. Don't delete them.
- Old Shopify records removed in the move: A `@` 23.227.38.32, A `*` 23.227.38.65 and CNAME `www` d4a49c-3.myshopify.com.
- Always Use HTTPS is on, so http:// addresses redirect to https://.
