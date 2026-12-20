# Reunion Hackathon site

Static site (HTML, CSS, JS, no build step) for the Reunion Hackathon. A push to `main` deploys it on Vercel.

## Rules

- Test command: `bash scripts/check.sh` (en.html freshness, sitemap, JSON-LD).
- Never push or merge without the owner saying "push". A push to `main` is a live deploy. Claude opens a PR and stops; it never merges.
- After any `index.html` edit run `python3 make_en.py`, because `en.html` is generated from it and the check fails when it is stale. Never edit `en.html` by hand.
- The canonical event date is 2-4 April 2027 and must be identical in every place (pages, `llms.txt`, JSON-LD, `sitemap.xml`, `print/`, `brand/`, `make_en.py`). Search the whole repo when it appears in a change.
- Off limits: `vercel` commands, `.github/`, `.claude/`, `scripts/check.sh` (they decide what passes and what ships).

## Done means

check.sh passes and a PR is open.

Internal files (`CLAUDE.md`, `REVIEW.md`, `.claude`, `scripts`) are listed in `.vercelignore` so they are not served publicly.
