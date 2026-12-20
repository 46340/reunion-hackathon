---
name: verify
description: Run the static Reunion Hackathon site locally and confirm check.sh passes before opening a PR.
---

# Verify

Plain HTML, CSS and JS, no build step. `en.html` is generated from `index.html`. "Working" means the pages render, `en.html` is fresh and `scripts/check.sh` passes.

## Run it

1. `python3 -m http.server 8000` from the repo root, then open http://localhost:8000/ (Polish) and http://localhost:8000/en.html (English).
2. Look at every page you changed: split-flap board, globe, countdown, FAQ, and the narrow (phone) layout. Check the browser console for errors.
3. After any `index.html` edit run `python3 make_en.py`, then reload `en.html`.

## Automated checks

`bash scripts/check.sh` from the repo root (needs only git and python3):

- Runs `python3 make_en.py` and fails if `en.html` or `index.html` changes (the build output was not committed).
- Parses `sitemap.xml` and every JSON-LD block in the top-level `*.html` files.

Exit 0 and `sitemap ok, N JSON-LD blocks parsed` means it passed. If it fails with "stale", run `python3 make_en.py` and commit the result. Never loosen the check.

## Facts that must match everywhere

The event date is 2-4 April 2027. After a date change, grep the whole repo (pages, `llms.txt`, JSON-LD, `sitemap.xml`, `print/`, `brand/`, `make_en.py`) for the old date.

## Do not

Do not push, merge or run `vercel`: a push to `main` deploys the live site.
