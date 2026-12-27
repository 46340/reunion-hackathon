// Prints the brand page to the PDF people download. Serve the repo on :8091 first.
import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.route(/googletagmanager|dojazdomat/, (route) => route.abort());
await page.goto("http://localhost:8091/brand/", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: new URL("reunion-hackathon-brand-book.pdf", import.meta.url).pathname, preferCSSPageSize: true, printBackground: true });
await browser.close();
