#!/usr/bin/env bash
# Static-site checks. A push to main deploys on Vercel, so stale en.html,
# a broken sitemap or invalid JSON-LD must fail here first.
set -euo pipefail
cd "$(dirname "$0")/.."

# en.html is generated from index.html. make_en.py also re-syncs the FAQPage
# JSON-LD inside index.html, so if either file changes the build was not run.
sum_files() { find en.html index.html -type f -print0 | sort -z | xargs -0 shasum; }
before=$(sum_files)
python3 make_en.py >/dev/null
if [ "$before" != "$(sum_files)" ]; then
  echo "en.html or index.html is stale: make_en.py changed them; review and commit the regenerated files" >&2
  exit 1
fi

python3 - <<'PY'
import glob, json, re, sys
import xml.etree.ElementTree as ET

errors = []
try:
    locs = [e.text for e in ET.parse("sitemap.xml").getroot().iter() if e.tag.endswith("}loc")]
    if not locs:
        errors.append("sitemap.xml: no <loc> entries")
except Exception as e:
    errors.append(f"sitemap.xml: {e}")

LD = re.compile(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', re.S | re.I)
n = 0
for f in sorted(glob.glob("*.html")):
    for i, m in enumerate(LD.finditer(open(f, encoding="utf-8").read()), 1):
        n += 1
        try:
            json.loads(m.group(1))
        except Exception as e:
            errors.append(f"{f}: JSON-LD block {i}: {e}")

print(f"sitemap ok, {n} JSON-LD blocks parsed")
if errors:
    print("\n".join(errors), file=sys.stderr)
    sys.exit(1)
PY
