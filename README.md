# superexcited.com

Super Excited. A clothing house. Plain HTML, CSS and JavaScript; no build step.

Run it locally, then open http://localhost:4173:

```bash
python3 -m http.server 4173 --directory public
```

| File | What it is |
|---|---|
| `public/products.js` | The collection: name, color and status |
| `public/img/` | One 1024×1536 image per piece on white, named by `photo` in `products.js`. AI-generated concepts. Files not named in `products.js` are left over from the first version and unused. |
| `public/` | The site. Only this folder is published. |
| `wrangler.jsonc` | Cloudflare settings |
| `tools/` | The first, illustrated product images. No longer used. |

To use a real product photo, put it on a white background and save it over the matching file in `public/img/`.

## Not done yet

- Selling. Every piece shows as sold out, and there is no bag or checkout.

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
