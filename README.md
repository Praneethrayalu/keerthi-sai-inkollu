# Keerthi Sai Inkollu portfolio

A single-page, scroll-driven portfolio built from Keerthi's resume. Static HTML, CSS and
JavaScript with no build step and no external requests.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

Upload the contents of this folder to any static host: Netlify, Vercel, GitHub Pages,
Cloudflare Pages or plain S3. `index.html` is the entry point, and relative paths mean it
also works from a subdirectory.

## Structure

```
index.html              all content and markup
assets/css/styles.css   design tokens, layout, motion, inlined fonts
assets/js/main.js       reveal, parallax, aura, magnetic hover, count-up
assets/favicon.svg
```

Fonts (Inter and Instrument Serif, latin subset) are embedded in `styles.css` as base64
woff2, so the page makes no network requests and looks the same opened locally or hosted.

## Notes

- Light pastel palette on a warm paper base, serif display type, layered cards and soft
  shadows. No photos of the person anywhere.
- Sections: hero, stats, profile with capabilities, experience, projects, toolkit and
  skills, education, certifications, contact.
- Motion: scroll reveals with stagger, a pointer aura and per-card spotlight, magnetic
  hover on links and cards, parallax pastel layers, a slow toolkit marquee, animated
  timeline rail, and count-up stats. All of it is skipped when the visitor has
  `prefers-reduced-motion: reduce` set.
- Keyboard accessible: skip link, visible focus rings, real links for email and phone.
- Content is taken only from the resume: no invented roles, dates, metrics or skills.
