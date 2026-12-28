// First-party visit counter for bettermindsfl.com.
// Stores monthly TOTALS only. Never stores or logs IP addresses, user agents,
// cookies, identifiers, full referrer URLs, or anything a visitor typed.
// Read the totals in Netlify: project > Blobs > "site-counts".
import { getStore } from "@netlify/blobs";

const PAGES = new Set(["home", "anxiety", "depression", "adhd", "postpartum", "medication-management",
  "insurance-pricing", "privacy", "es", "es-ansiedad", "es-depresion", "es-tdah", "es-posparto",
  "es-manejo-de-medicamentos", "es-seguros-y-precios"]);
const EVENTS = new Set(["view", "book_open", "book", "call", "email", "newsletter", "guide"]);
const SOURCES = new Set(["direct", "internal", "google", "bing", "ai", "instagram", "facebook", "linkedin",
  "tiktok", "newsletter", "directory", "other"]);

export function parse(text) {
  if (!text || text.length > 200) return null;
  let d;
  try { d = JSON.parse(text); } catch { return null; }
  if (!d || !PAGES.has(d.p) || !EVENTS.has(d.e) || !SOURCES.has(d.s)) return null;
  return { p: d.p, e: d.e, s: d.s };
}

export function add(data, { p, e, s }) {
  const bump = (group, key) => { (data[group] ??= {})[key] = (data[group][key] || 0) + 1; };
  bump("totals", e);
  (data.pages ??= {})[p] ??= {};
  data.pages[p][e] = (data.pages[p][e] || 0) + 1;
  if (e === "view" && s !== "internal") bump("visits_from", s);
  return data;
}

export default async (req) => {
  if (req.method !== "POST") return new Response(null, { status: 405 });
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return new Response(null, { status: 403 });
  const hit = parse(await req.text());
  if (!hit) return new Response(null, { status: 400 });

  const month = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit" })
    .format(new Date()).slice(0, 7);
  const store = getStore({ name: "site-counts", consistency: "strong" });
  // Compare-and-swap so two visitors at the same moment are both counted.
  for (let i = 0; i < 8; i++) {
    const cur = await store.getWithMetadata(month, { type: "json" });
    const next = add(cur?.data ?? {}, hit);
    const res = await store.setJSON(month, next, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (res.modified) break;
    await new Promise((r) => setTimeout(r, 20 + Math.random() * 60 * (i + 1)));
  }
  return new Response(null, { status: 204 });
};

export const config = { path: "/api/count" };
