/* Umami events for reunion-hackathon.pl (self-hosted, no cookies).
   Clicks, sections seen, scroll depth, FAQ, cookie choice, JS errors.
   Never sends typed text, form values or anything that identifies a visitor. */
(() => {
  const lang = document.documentElement.lang || "pl";
  const queue = [];
  const send = (name, data) => {
    const payload = { lang, ...data };
    if (window.umami?.track) window.umami.track(name, payload);
    else queue.push([name, payload]);
  };
  /* s.js loads deferred and may arrive after the first events; flush them once it is ready. */
  const flush = setInterval(() => {
    if (!window.umami?.track) return;
    clearInterval(flush);
    queue.splice(0).forEach(([n, p]) => window.umami.track(n, p));
  }, 500);
  setTimeout(() => clearInterval(flush), 20000);
  window.rhTrack = send;
  /* Events from inline page scripts that ran before this file. */
  (window.rhQ || []).splice(0).forEach(([n, d]) => send(n, d));

  const short = (s, n = 60) => (s || "").replace(/\s+/g, " ").trim().slice(0, n);
  const place = (el) => {
    const box = el.closest("section[id], nav, header, footer, .bar, .rh-consent, main");
    if (!box) return "inne";
    return box.id || box.classList[0] || box.tagName.toLowerCase();
  };

  /* Link clicks: capture phase, so links with their own JS handlers (Luma checkout, smooth scroll) still count. */
  function linkEvent(a) {
    const href = a.getAttribute("href") || "";
    const where = place(a);
    if (href.startsWith("mailto:")) return ["mail-klik", { temat: /deck/i.test(href) ? "deck" : "kontakt", miejsce: where }];
    if (href.startsWith("tel:")) return ["telefon-klik", { miejsce: where }];
    if (href.startsWith("#")) return ["nawigacja", { cel: href.slice(1) || "top", miejsce: where }];
    let url;
    try { url = new URL(href, location.href); } catch { return null; }
    if (url.hostname.endsWith("luma.com") || url.hostname.endsWith("lu.ma")) return ["luma-klik", { miejsce: where }];
    if (url.hostname.endsWith("linkedin.com")) {
      return ["linkedin-klik", { profil: decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || ""), miejsce: where }];
    }
    if (url.origin !== location.origin) return ["wyjscie", { domena: url.hostname.replace(/^www\./, ""), miejsce: where }];
    const target = url.pathname.replace(/\.html$/, "").replace(/\/index$/, "/") || "/";
    if (/^\/?(en)?$/.test(target.replace(/^\//, "")) && a.closest("nav, .bar, .lang, header")) {
      return ["jezyk", { na: target === "/en" ? "en" : "pl", miejsce: where }];
    }
    return ["podstrona", { cel: target + (url.hash || ""), miejsce: where }];
  }

  document.addEventListener("click", (e) => {
    const el = e.target.closest?.("a, button, summary, .soon, .off, [aria-disabled='true']");
    if (!el) return;
    if (el.matches(".soon, .off, [aria-disabled='true']") && !el.matches("a[href]")) {
      send("aplikuj-wkrotce-klik", { miejsce: place(el) });
      return;
    }
    if (el.matches(".soon[href]")) send("aplikuj-wkrotce-klik", { miejsce: place(el) });
    if (el.tagName === "A") {
      const ev = linkEvent(el);
      if (ev) send(ev[0], ev[1]);
      return;
    }
    if (el.closest(".rh-consent")) {
      send("cookies", { wybor: el.classList.contains("yes") ? "akceptuje" : el.classList.contains("no") ? "odrzucam" : short(el.textContent, 30) });
      return;
    }
    if (el.tagName === "BUTTON" && el.type !== "submit") {
      send("przycisk", { nazwa: el.id || short(el.getAttribute("aria-label") || el.textContent, 40), miejsce: place(el) });
    }
  }, true);

  /* FAQ: which questions get opened. */
  document.addEventListener("toggle", (e) => {
    const d = e.target;
    if (d.tagName !== "DETAILS" || !d.open) return;
    send("faq", { pytanie: short(d.querySelector("summary")?.textContent) });
  }, true);

  /* Sections actually seen (once per page view). */
  const seen = new Set();
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const id = en.target.id;
        if (!en.isIntersecting || seen.has(id)) return;
        seen.add(id);
        io.unobserve(en.target);
        send("sekcja", { id });
      });
    }, { threshold: 0.35 });
    const watch = () => document.querySelectorAll("section[id]").forEach((s) => io.observe(s));
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", watch) : watch();
  }

  /* Scroll depth. */
  const marks = [25, 50, 75, 90, 100];
  let next = 0, ticking = false;
  addEventListener("scroll", () => {
    if (ticking || next >= marks.length) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const pct = max > 0 ? Math.round((scrollY / max) * 100) : 100;
      while (next < marks.length && pct >= marks[next]) send("scroll", { procent: marks[next++] });
    });
  }, { passive: true });

  /* Copying text (e.g. the e-mail address): only where, never what. */
  document.addEventListener("copy", (e) => send("kopiowanie", { miejsce: place(e.target.nodeType === 1 ? e.target : e.target.parentElement || document.body) }));

  /* JavaScript errors, at most 3 per page view. */
  let errors = 0;
  addEventListener("error", (e) => {
    if (errors++ >= 3 || !e.message) return;
    send("blad-js", { komunikat: short(e.message, 100), plik: short((e.filename || "").split("/").pop(), 40) });
  });
})();
