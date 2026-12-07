# Monèshrey website revamp (demo)

Redesigned storefront for moneshrey.in by Inloop Media, built from the website revamp brief. Static HTML, CSS and JavaScript, deployed on Vercel.

## Two design directions

The home page (`/`) is a picker with one card per design. Each design is a complete site in its own folder:

| Folder | Design | What it is |
|---|---|---|
| `design-1/` | 1 · The Editorial | The demo as it was live on 21 Nov 2026: white editorial page, four-slide hero carousel, creator reels in the hero, dark footer |
| `design-2/` | 2 · The Atelier | The audit's revamp direction, built to the brief: full-bleed editorial layout, arched shade wall, Build-your-trio banner, wedding-season banner, reviews, creator reels, delayed sign-up pop-up |

Inside each folder the pages are the same:

| URL | File | What it is |
|---|---|---|
| `/design-N/` | `index.html` | Homepage |
| `/design-N/shop` | `shop.html` | Shade wall with Nudes / Pinks / Browns / Bolds filters (`?family=browns`) |
| `/design-N/shades/<shade>` | `product.html` | One template for all 8 shades, e.g. `/design-2/shades/nude-eclipse` |
| `/design-N/trio` | `trio.html` | Build your trio, any 3 for ₹999 (`?with=<shade>` pre-selects one) |
| `/design-N/find-your-shade` | `find-your-shade.html` | 3-question shade quiz |
| `/design-N/about`, `/contact`, `/help` | | Brand story, contact, help centre |

Clean URLs and the `/design-N/shades/*` routes come from `vercel.json`. `previews/` holds the card images.

**Photography.** Design 1 uses `images/`. Design 2 uses `images-hd/`: the same photos upscaled locally with Real-ESRGAN (Qualcomm's ONNX build of realesr-general-x4v3) with the colour locked to the original, so every lipstick shade stays as photographed.

## Shared files per design

- `assets/site.css`: all styles.
- `assets/site.js`: shade data, header, menu, bag, footer and WhatsApp button. **Store settings** (WhatsApp number, COD, free-shipping limit, delivery days, email, phone) are in `CFG` at the top.
- `assets/home.js`: homepage-only behaviour.

## Preview locally

Pages use root-relative paths, so serve the folder rather than opening a file:

```
npx vercel dev
```

## Demo content to replace before launch

Sample reviews (connect Judge.me), story copy, the quiz matching table, and items marked "to be added" (ingredient list, skin-tone swatches, policy texts).
