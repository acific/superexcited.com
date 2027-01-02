# superexcited.com

**Since January 2, 2027 the live site is the Super Excited! Games site** (Kingdom Crash and Pied Viper): one page, `public/index.html`, with its pictures and videos in `public/art/`. The art was made in Muse. `art/loader.mp4` is the opening logo animation.

The black and yellow extreme-sports games and swag site it replaced is commit `ff4db1a`. To bring it back: `git checkout ff4db1a -- public`, delete `public/art`, then publish. Everything below about fonts, products, film and swag describes that earlier site; "Publish a change" and "Domain" still apply.

Super Excited. A game company, with its own swag. The logo is the name in words, with no symbol.

**Brand fonts:** two of our own, always in capitals.

| Font | Use it for | To install or send to a printer |
|---|---|---|
| **Super Excited**, the main font | The name, product names, headlines | `../super-excited-product/font/SuperExcited.ttf` |
| **Super Excited Hand**, the fun hand-drawn one | Small touches: "Games first. Swag second.", a game's kind and status, "Next" | `../super-excited-product/font/SuperExcitedHand.ttf` |

The main font is drawn from the lettering on the hoodie photo, and every character is ours. The hand-drawn font is drawn from the snowboard photo; its numbers and punctuation come from League Spartan, so that one is under the SIL Open Font License (`public/fonts/OFL.txt`). Web files are in `public/fonts/`.

Small text is Archivo.

Run it locally, then open http://localhost:4173:

```bash
python3 -m http.server 4173 --directory public
```

| File | What it is |
|---|---|
| `public/products.js` | The games (`GAMES`: name, kind, one line, photo, status) and the clothing (`SWAG`: name, color, status) |
| `public/film.js` | The film look on the slider (WebGL): soft lens, color fringes, dust, and the burn from one photo to the next. The grain, edge blurs and page transitions are in `style.css` and `app.js`. People who ask for reduced motion, or whose browser has no WebGL2, get the plain slider. |
| `public/img/x-*.webp` | The games: one 16:9 photo per slide at the top of the home page, used again on the game's page (`x-car` is only on Brake Late's page). AI-generated concepts with fictional athletes. PNGs are in `../super-excited-product/campaign/wide/`. |
| `public/img/s-*.webp` | The swag, one 1024×1536 photo per piece on black. AI-generated concepts with fictional models. PNGs are in `../super-excited-product/extreme-line/`. Other files in `public/img/` are from earlier versions and unused. |
| `public/` | The site. Only this folder is published. |
| `wrangler.jsonc` | Cloudflare settings |
| `tools/font/` | The source of both fonts: `build_main.py` and `build_hand.py` |
| `tools/` (the rest) | The first, illustrated product images. No longer used. |

To use a real product photo, put it on a black background and save it over the matching file in `public/img/`.

## Not done yet

- The games. Brake Late, Pull Later, Skip Gravity, Wake the Mountain and Eat Sand are names and ideas, shown as coming soon. Nothing is playable yet. No game on Steam or the App Store had those exact names on January 1, 2027, but that was a quick search, not a trademark check.
- Selling. Every piece of swag shows as coming soon, and there is no bag or checkout.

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
