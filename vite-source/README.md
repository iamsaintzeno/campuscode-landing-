# CampusCode — Landing Page (Vite Source)

The editable Vite source for the new CampusCode landing page. It lives in
the `vite-source/` folder of the
[campuscode-changes](https://github.com/koushik20052005/campuscode-changes)
repo; the built static files served by Vercel are at that repo's root.

**Live site:** https://campuscode-changes.vercel.app/

## What it is

A single-page React 19 + Vite + Tailwind CSS app. No backend — it is the
landing page only. The full CampusCode hackathon platform lives in a
separate repo: https://github.com/koushik20052005/CampusCode

The design combines the best of the Round 2 rebuild demos — Piyush's clean
redesign (base), Bilal's playful variant, Shripaad's boarding-pass concept,
Shambhavi's brutalist editorial, and Raj Shah's redesign. The base of this
project is Piyush's redesign:
https://github.com/piyush-141/campuscode-redesign

## Sections (in order)

3D hero (BUILD. COMPETE. SHIP.) → walkthrough video → FROM IDEA TO IMPACT
winding path → Great ideas need builders (scroll-driven avatar animation) →
crossing marquee banners → SHUFFLE THE DECK (draggable track cards) →
ENTER THE ARENA (challenge tickets) → GREAT IDEAS NEED BUILDERS (mission) →
WHERE STUDENTS BUILD (glossy sphere) → HOW IT WORKS (hanging tag cards) →
"Your next project starts here." end card → footer.

Login and signup use the arena theme (split card, BUILD / COMPETE / SHIP
panel, students illustration). Popups: Terms, Privacy Policy, Contact /
Support, Hackathon Rules, FAQ.

## Run it locally

```bash
npm install
npm run dev
```

Then open the local address Vite prints (usually http://localhost:5173).

## Build for production

```bash
npm run build
```

This writes the static site to `dist/`. Preview the production build with:

```bash
npm run preview
```

## Project structure

```
.
├── index.html              # Entry point
├── vite.config.js          # Vite config
├── package.json            # Scripts + dependencies
├── public/                 # Static files copied to dist/ as-is
│   ├── arena-students.webp
│   ├── avatars/            # Scroll-animation avatar photos
│   └── vercel.json         # SPA rewrites (copied to dist/)
├── src/
│   ├── main.jsx            # App entry
│   ├── App.jsx             # Page composition
│   ├── components/         # Sections, auth pages, popups, UI bits
│   ├── data/               # Track + content data
│   ├── lib/                # Helpers
│   ├── styles/             # Section styles
│   └── assets/             # Images + walkthrough video (bundled)
├── doc/                    # Content brief + reference screenshots
├── final-ui/               # Final UI reference screenshots
└── ui/                     # Design reference screenshots
```

## Deploy

The live site deploys from the `campuscode-changes` repo root, and this
source lives in that same repo under `vite-source/`. After a change:

1. `npm run build` in `vite-source/`.
2. Copy the fresh `dist/` contents to the repo root, keeping its folder
   layout (`assets/js/`, `assets/css/`, `assets/images/`,
   `assets/videos/` — see the root README).
3. Push — Vercel auto-deploys from `main`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) in the `campuscode-changes` repo
for the contribution flow. Keep the build reproducible: after any change,
`npm run build` must succeed and produce the same hashed filenames when
nothing changed.
