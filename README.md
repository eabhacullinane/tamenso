# tamenso.com

Static site, served free by GitHub Pages (custom domain in `CNAME`).

## Change the words
English is the main site (`/`); Italian and French are versions at `/it/` and `/fr/`. Visitors are never redirected; they choose with EN · IT · FR.

Edit `src/content/en.json`, `src/content/it.json` or `src/content/fr.json`, then run:

    python3 build.py

This rebuilds `index.html` (English), `it/index.html` and `fr/index.html`. Commit everything and push.

## Change the layout
`src/template.html` (structure, shared by all three languages) and `styles.css`.
Every `{{key}}` in the template must exist in all three JSON files; the build stops and names any missing key.

## Pages
- `/` English · `/it/` Italiano · `/fr/` Français
- `/mentions-legales.html` legal notice (fill in SIREN and address)

## Booking link, WhatsApp, photo
Open `src/config.json`, fill in what you have, then run `python3 build.py` and push:
- `booking_url`: your booking page (e.g. Cal.com). Adds "Book a free 20-minute call" in the hero and contact sections.
- `whatsapp`: your number with country code, e.g. `+39 333 123 4567`. Adds a WhatsApp link in contact and the footer (and in the hero if there is no booking link).
- `photo`: path to your photo, e.g. `/assets/img/eabha.jpg` (put the file in `assets/img/`). Replaces the door picture in About.
Leave a field empty and that element simply doesn't appear.

## Link previews
`assets/og/og-en.jpg`, `og-it.jpg`, `og-fr.jpg` (1200×630) are the images WhatsApp, LinkedIn and Facebook show when the site is shared.
