# One Way Call Taxi — Website

A fast, modern, mobile-first website for **One Way Call Taxi**, a one-way drop taxi service across South India.

Built as plain **HTML + CSS + vanilla JavaScript** — no framework, no build step.

## Features

- **Instant fare booking widget** — location autocomplete, trip types (One Way / Round Trip / Local / Package), vehicle picker with live per-vehicle fares
- **Book on WhatsApp** — the full booking (route, vehicle, fare, date/time, passengers, luggage, landmark, contact) is pre-filled into a WhatsApp message. No backend required.
- **Single source of pricing** — all fares come from `assets/js/data.js`
- **SEO route pages** — one template (`route.html`) generates a unique, indexable page for any route via `?from=&to=`
- **Light & dark themes**, fully responsive, accessible (focus states, ARIA labels, reduced-motion support)
- **Animated road** in the hero — a top-view taxi with the road running beneath it

## Pages

| Page | Purpose |
|---|---|
| `index.html` | Home — hero, booking widget, how it works, popular routes |
| `tariff.html` | Full tariff chart — per-km rates, driver bata, permit charges |
| `routes.html` | All routes & cities |
| `route.html` | Reusable per-route SEO template (`?from=Chennai&to=Madurai`) |
| `about.html` | About, contact & FAQ |
| `blog.html` | Travel tips & route guides |
| `feedback.html` | Rate your ride (sends via WhatsApp) |
| `cancellation.html` · `privacy.html` · `terms.html` · `disclaimer.html` | Policies |

## Local development

No build needed — just serve the folder:

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Deploying to Cloudflare Pages

1. Connect this repository in the Cloudflare Pages dashboard
2. **Build command:** _(leave empty)_
3. **Build output directory:** `/`

`_headers` (caching + security), `_redirects` (old `.php` URL compatibility), `robots.txt` and `sitemap.xml` are included.

## Google Maps (optional)

Location suggestions work offline out of the box. To enable live Google Places autocomplete, add your own Maps API key in `assets/js/booking.js`:

```js
var OCT_MAPS_KEY = "YOUR_KEY_HERE";
```

## Contact

Phone / WhatsApp: **94999 22073** · support@onewaycalltaxi.in
