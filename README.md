# CampusCode — New Landing Page

The new CampusCode landing page: a static build assembled from the best of the
Round 2 rebuild demos (Piyush's clean redesign, Bilal's playful variant,
Shripaad's boarding-pass concept, Shambhavi's brutalist editorial, and
Raj Shah's redesign).

**Live site:** https://campuscode-changes.vercel.app/

**Main product repo:** https://github.com/koushik20052005/CampusCode
(the full hackathon platform — React + Node/Express + PostgreSQL).
This repo is only the landing page.

## What it is

A single-page React 19 + Vite + Tailwind CSS build, served as static files.
No backend, no build step needed to view it — open `index.html` through any
static file server and it runs.

## Sections (in order)

1. **3D hero** — BUILD. COMPETE. SHIP. (ends after the Explore Hackathons
   button; COMPETE fills violet on hover)
2. **Walkthrough video** — "What is CampusCode"
3. **FROM IDEA TO IMPACT** — winding path
4. **Great ideas need builders** — scroll-driven avatar animation
5. **Crossing marquee banners**
6. **SHUFFLE THE DECK** — draggable track cards (+10% size)
7. **ENTER THE ARENA** — challenge tickets
8. **GREAT IDEAS NEED BUILDERS** — mission, lightbulb illustration
9. **WHERE STUDENTS BUILD** — glossy sphere
10. **HOW IT WORKS** — hanging tag cards
11. **"Your next project starts here."** — end card (full-bleed)
12. **Footer**

Login and signup use the arena theme: split card with the BUILD / COMPETE /
SHIP panel and the students illustration, Archivo + Space Mono type. Single
form flow: Welcome back + Sign in, Create account button below, Create your
account form with a terms checkbox, then an OTP step with simple animations.
The cards are big and the content fills them — no dead space at the bottom.

Popups: Terms and Conditions (signup checkbox and footer TERMS), Privacy
Policy (footer PRIVACY), Contact/Support (footer CONTACT and Support, with
mail and a form), Hackathon Rules and FAQ. Footer links point to real
sections (About, Hackathons, How it works, Community) — no dead links.

Responsive across desktop, laptop, tablet and mobile.

## Project structure

```
.
├── index.html              # Entry point — loads the JS + CSS bundles
├── README.md               # This file
├── CONTRIBUTING.md         # How to contribute
├── vercel.json             # SPA rewrites (/login, /signup, /explore, …)
├── _redirects              # SPA fallback (/* -> /index.html)
├── vite-source/            # Editable Vite source for this page (see below)
└── assets/
    ├── js/                 # Bundled JavaScript (React app + 3D hero)
    ├── css/                # Bundled stylesheet
    ├── images/             # Logo, track cards, hero illustration
    │   └── avatars/        # Scroll-animation avatar photos
    └── videos/             # Walkthrough video
```

## Run it locally

Any static file server works. From the repo root:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser.

## Deploy

Pushing to `main` auto-deploys to Vercel
(https://campuscode-changes.vercel.app/). The `vercel.json` rewrites keep
client-side routes (`/login`, `/signup`, `/explore`, …) working, and
`_redirects` is the SPA fallback.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

> Note: the editable Vite source for this page lives in this repo under
> [`vite-source/`](vite-source/) (React 19 + Vite + Tailwind). Small fixes
> (copy, links, images) can be made to the built files here directly. For
> bigger design changes, edit the Vite source, rebuild, and replace the
> files in `assets/` + `index.html` — see CONTRIBUTING.md.
