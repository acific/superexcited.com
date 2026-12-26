# superexcited.com

Super Excited. A lifestyle company. Plain HTML, CSS and JavaScript; no build step.

Run it locally, then open http://localhost:4173:

```bash
python3 -m http.server 4173
```

| File | What it is |
|---|---|
| `products.js` | Every product, price and size. **All placeholders until launch.** |
| `img/` | One transparent 1000×1000 image per product, named after its `id` |
| `index.html`, `style.css`, `app.js` | The site |
| `tools/` | Draws the concept product images: `node tools/render.mjs` (needs Chrome) |

To use a real product photo, cut out the background and save it over the matching file in `img/`.

## Not done yet

- Checkout. The bag works, but the checkout button is off.
- Domain. The site is live at https://acific.github.io/superexcited.com/ (GitHub Pages, `main` branch).
  superexcited.com still points to a switched-off Shopify store (checked December 25, 2026).

## Pointing superexcited.com here

The domain is registered at GoDaddy (Wild West Domains); DNS is on ns1/ns2.mediatemple.net. Change only these:

| Type | Host | Old value | New value |
|---|---|---|---|
| A | @ | 23.227.38.32 | 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 (four records) |
| CNAME | www | Shopify | acific.github.io |

Leave the MX (Google email) and TXT records alone. Then set the custom domain:

```bash
gh api -X PUT repos/acific/superexcited.com/pages -f cname=superexcited.com
```
