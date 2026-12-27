# Brand book

Strona https://www.reunion-hackathon.pl/brand: kolory, logo, pisma, zasady. Jedno źródło dla ludzi (`index.html`),
dla AI (`brand.md`) i do pobrania (PDF).

- PDF powstaje z tej samej strony: `node brand/pdf.mjs` (strona musi działać na `http://localhost:8091`, wymaga Playwright).
- Po zmianie koloru, pisma albo logo w `styles.css` popraw `index.html` i `brand.md`, potem zrób PDF od nowa.
- `book/` to pełny brand book roboczy (82 slajdy). Nie trafia na stronę.
