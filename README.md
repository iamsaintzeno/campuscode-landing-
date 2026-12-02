# CampusCode — New Landing Page

The new CampusCode landing page, based on Raj Shah's redesign
(campuscode-changes1) with our arena login/signup and popups kept, and the
four sections Raj had switched off restored.

**Live site:** https://campuscode-changes.vercel.app/

**Main product repo:** https://github.com/koushik20052005/CampusCode
(the full hackathon platform — React + Node/Express + PostgreSQL).
This repo is only the landing page.

## What it is

A single-page React 19 + Vite + Tailwind CSS build, served as static files.
No backend, no build step needed to view it — open `index.html` through any
static file server and it runs.

## Navbar

Raj's Dynamic Island design: a full-width light bar at the top with the logo,
Ecosystem, Watch, How it works, Tickets and Mission, plus a Login link and a
Sign up button. Once you scroll, it shrinks into a floating dark glass pill
in the middle of the screen with the same links in white and a lime Sign up
button. On mobile the hamburger menu carries Login + Sign up.

## Sections (in order)

1. **3D hero** — BUILD. COMPETE. SHIP. (ends after the Explore Hackathons
   button; COMPETE fills violet on hover)
2. **Crossing marquee banners** — lime-green + purple diagonal bands
3. **Ecosystem** — orbiting atom
4. **Walkthrough video** — "What is CampusCode"
5. **FROM IDEA TO IMPACT** — winding path
6. **HOW IT WORKS** — hanging tag cards
7. **Great ideas need builders** — scroll-driven avatar animation
8. **SHUFFLE THE DECK** — draggable track cards (+10% size)
9. **ENTER THE ARENA** — challenge tickets
10. **GREAT IDEAS NEED BUILDERS** — mission, lightbulb illustration
11. **WHERE STUDENTS BUILD** — glossy sphere
12. **"Your next project starts here."** — end card (full-bleed)
13. **Footer**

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

```text
.
├── index.html              # Entry point — loads the JS + CSS bundles
├── README.md               # This file
├── CONTRIBUTING.md         # How to contribute
├── vercel.json             # SPA rewrites (/login, /signup, /explore, …)
├── _redirects              # SPA fallback (/* -> /index.html)
├── vite-source/            # Editable Vite source for this page (see below)
├── assets/                 # Bundled JS + CSS + imported images/video
├── avatars/                # Scroll-animation avatar photos
├── arena-students.webp     # Login/signup illustration
└── campuscode-logo-mark.png
```

The build output is used exactly as Vite produces it — flat, no
post-processing. `npm run build` in `vite-source/` reproduces the files at
the repo root.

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
> files at the repo root with the fresh `dist/` output — see CONTRIBUTING.md.
