# superexcited.com

Super Excited. A clothing house. The logo is the name in words, with no symbol.

**Brand fonts:** two, always in capitals.

- **Super Excited**, for the name and the biggest moments. Our own font, drawn from the lettering on the snowboard photo. Web file: `public/fonts/super-excited.woff2`; to install or send to a printer: `../super-excited-product/font/SuperExcited.ttf`. Made by `tools/font/build.py`. Numbers and punctuation come from League Spartan, so the font is under the SIL Open Font License (`public/fonts/OFL.txt`).
- **[Anton](https://fonts.google.com/specimen/Anton)**, for product names and headlines. Free under the same license, and loads from Google Fonts.

Small text is Archivo.

Run it locally, then open http://localhost:4173:

```bash
python3 -m http.server 4173 --directory public
```

| File | What it is |
|---|---|
| `public/products.js` | The slider photos (`SHOTS`) and the collection: name, color and status |
| `public/img/x-*.webp` | The slider at the top of the home page, one 16:9 photo per slide. AI-generated concepts with fictional athletes. PNGs are in `../super-excited-product/campaign/wide/`. |
| `public/img/s-*.webp` | The line, one 1024×1536 photo per piece on black. AI-generated concepts with fictional models. PNGs are in `../super-excited-product/extreme-line/`. Other files in `public/img/` are from earlier versions and unused. |
| `public/` | The site. Only this folder is published. |
| `wrangler.jsonc` | Cloudflare settings |
| `tools/font/` | The source of the Super Excited font |
| `tools/` (the rest) | The first, illustrated product images. No longer used. |

To use a real product photo, put it on a black background and save it over the matching file in `public/img/`.

## Not done yet

- Selling. Every piece shows as coming soon, and there is no bag or checkout.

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
