# superexcited.com

Super Excited. A clothing house. The logo is the name in words, with no symbol.

**Brand fonts:** two of our own, always in capitals.

| Font | Use it for | To install or send to a printer |
|---|---|---|
| **Super Excited**, the main font | The name, product names, headlines | `../super-excited-product/font/SuperExcited.ttf` |
| **Super Excited Hand**, the fun hand-drawn one | Small touches: the "Made by hand" line, "Next" | `../super-excited-product/font/SuperExcitedHand.ttf` |

The main font is drawn from the lettering on the hoodie photo, and every character is ours. The hand-drawn font is drawn from the snowboard photo; its numbers and punctuation come from League Spartan, so that one is under the SIL Open Font License (`public/fonts/OFL.txt`). Web files are in `public/fonts/`.

Small text is Archivo.

Run it locally, then open http://localhost:4173:

```bash
python3 -m http.server 4173 --directory public
```

| File | What it is |
|---|---|
| `public/products.js` | The slider photos (`SHOTS`) and the collection: name, color and status |
| `public/film.js` | The film look on the slider (WebGL): soft lens, color fringes, dust, and the burn from one photo to the next. The grain, edge blurs and page transitions are in `style.css` and `app.js`. People who ask for reduced motion, or whose browser has no WebGL2, get the plain slider. |
| `public/img/x-*.webp` | The slider at the top of the home page, one 16:9 photo per slide. AI-generated concepts with fictional athletes. PNGs are in `../super-excited-product/campaign/wide/`. |
| `public/img/s-*.webp` | The line, one 1024×1536 photo per piece on black. AI-generated concepts with fictional models. PNGs are in `../super-excited-product/extreme-line/`. Other files in `public/img/` are from earlier versions and unused. |
| `public/` | The site. Only this folder is published. |
| `wrangler.jsonc` | Cloudflare settings |
| `tools/font/` | The source of both fonts: `build_main.py` and `build_hand.py` |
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
