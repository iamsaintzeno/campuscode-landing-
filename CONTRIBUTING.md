# Contributing to the CampusCode landing page

Thanks for helping improve the CampusCode landing page. This guide explains
how this repo is laid out and how to get a change in.

## What this repo is

This repo holds the **built static output** of the landing page (a React 19 +
Vite + Tailwind CSS build) at its root — and the **editable Vite source**
under [`vite-source/`](vite-source/). That shapes what kind of contributions
fit where:

| Change | Where it goes |
|---|---|
| Fix copy, a link, or the favicon | `index.html` |
| Replace an image, avatar, or the video | `assets/images/`, `assets/videos/` |
| Fix the README or this guide | `README.md`, `CONTRIBUTING.md` |
| Bigger design or layout change | Edit `vite-source/`, rebuild, and replace the build output (see below) |

**Do not edit the minified bundles in `assets/js/` and `assets/css/`
directly** — they are generated files. If a fix needs a code change, rebuild
from source instead.

## For bigger changes (rebuild flow)

1. Make the change in the Vite source under `vite-source/`.
2. Run the production build from there:

   ```bash
   cd vite-source
   npm install
   npm run build
   ```

3. Replace `index.html` and the files under `assets/` at the repo root
   with the fresh `dist/` output, keeping the folder layout in
   [README.md](README.md#project-structure):
   `assets/js/`, `assets/css/`, `assets/images/`, `assets/videos/`.
4. Update every path reference if a filename changes (hashed names change on
   every build — update `index.html` and any asset path inside the JS
   bundle to match).
5. Preview locally (below) and check every image, the video, and the
   login/signup routes before opening a PR.

## Preview locally

Any static file server works. From the repo root:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Check desktop and mobile widths, and visit
`/login` and `/signup` to confirm the SPA rewrites still work.

## Opening a pull request

1. Fork the repo and create a branch from `main`:
   `git checkout -b fix/short-description`.
2. Keep the change focused — one thing per PR.
3. In the PR description, say what changed and what you checked
   (e.g. "previewed locally, all images load, /login works").
4. Keep the folder layout as documented in
   [README.md](README.md#project-structure). New images go in
   `assets/images/`, new video in `assets/videos/`, never loose at the root.
5. Do not commit `node_modules`, editor config, or OS files (`.DS_Store`,
   `Thumbs.db`).

## Reporting a bug

Open an issue with: what you saw, where (page/section + desktop or mobile),
and a screenshot if you can. If the live site is affected, say so — the
live site deploys from `main` on every push.

## Questions

Open an issue, or reach out on the CampusCode Instagram
[@campuscode.co.in](https://www.instagram.com/campuscode.co.in).
