/**
 * Fetches your Google Scholar profile and prints updated PUBLICATIONS data.
 * Run with: node scripts/fetch-scholar.mjs
 *
 * Copy the printed output into the PUBLICATIONS constant in src/app/App.tsx.
 * Google Scholar occasionally blocks automated requests — if it fails, try again later.
 */

const SCHOLAR_URL = "https://scholar.google.com/citations?user=BfGfzocAAAAJ&hl=en&sortby=pubdate";

const res = await fetch(SCHOLAR_URL, {
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
  },
});

if (!res.ok) {
  console.error(`Fetch failed: ${res.status} ${res.statusText}`);
  process.exit(1);
}

const html = await res.text();

// Parse overall metrics
const totalMatch = html.match(/All<\/a>\s*<\/td>\s*<td[^>]*>(\d+)/);
const hMatch = html.match(/h-index<\/a>\s*<\/td>\s*<td[^>]*>\d+<\/td>\s*<td[^>]*>(\d+)/);
const total = totalMatch?.[1] ?? "?";
const hIndex = hMatch?.[1] ?? "?";

// Parse individual publications
const pubRegex =
  /<tr[^>]*class="gsc_a_tr"[^>]*>.*?<a[^>]*class="gsc_a_at"[^>]*>(.*?)<\/a>.*?<span[^>]*class="gsc_a_h[^"]*"[^>]*>(\d*)<\/span>.*?<span[^>]*class="gsc_a_y[^"]*"[^>]*>.*?<span[^>]*>(\d{4})<\/span>/gs;

const pubs = [];
for (const m of html.matchAll(pubRegex)) {
  pubs.push({
    title: m[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'"),
    citations: parseInt(m[2] || "0"),
    year: m[3],
  });
}

console.log(`\n=== Google Scholar Summary ===`);
console.log(`Total citations : ${total}`);
console.log(`h-index         : ${hIndex}`);
console.log(`Publications    : ${pubs.length}\n`);
console.log("=== Publications ===");
pubs.forEach((p, i) => {
  console.log(`${i + 1}. [${p.citations} citations, ${p.year}] ${p.title}`);
});
