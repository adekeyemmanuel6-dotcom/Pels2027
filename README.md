# PELS 2027 site snapshot (https://pels2027.netlify.app/)

Full copy of the live site, saved for reference.

- `index.html` – page markup (nav, hero, story, vision, wedding needs, FAQs, give/contribute)
- `styles.css`, `luxury.css` – layout and design (luxury.css overrides styles.css)
- `app.js` – wedding needs data (14 items, NGN costs), progress bars, contribution modal
- `sanity-live.js` – optional Sanity live-data sync
- `assets/*.jpg` – the 14 need-card photos
- `CONTENT.txt` – all visible text extracted from the page

## Design tokens (luxury.css)
- Colours: plum #21102e, purple #32184c / #45235f, gold #c7a35b, champagne #eddba9, ivory #fbf8fc, lavender #d8c7e8, ink #281c31, muted #74697b
- Fonts: Cormorant Garamond (headings/serif), DM Sans (body) via Google Fonts
- Max width 1240px; theme-color #32184c

## Not captured
- Hero background image from Unsplash (photo-1519741497674-611481863552) – host was not allowed; the CSS still references the remote URL.
- `assets/wedding-editorial.png` is referenced in CSS but returns 404 on the live site.
