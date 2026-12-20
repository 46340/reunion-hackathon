# Review rules

A failure here is a live-site failure: a merge to `main` deploys on Vercel, and the site is public.

- Every finding needs `file:line` evidence. No evidence, no finding.
- Flag first: an event date other than 2-4 April 2027 anywhere; `index.html` changed without the matching `en.html`; `en.html` edited by hand; removed or changed canonical, hreflang, JSON-LD, `noindex` rules in `vercel.json`; analytics or tracking running before consent (`consent.js`); personal data or partner contact details in a diff.
- Flag new pages missing from `sitemap.xml` and files that should not be public but are not in `.vercelignore`.
- Skip what `scripts/check.sh` already checks (en.html freshness, sitemap parse, JSON-LD syntax).
- Skip style and wording preferences unless the text is wrong.
- At most 5 nits, after the real findings.
