// Builds the book shelf from books.json at build time.
// For each book: finds its cover on Open Library, picks the cover's main color for the spine,
// and sizes the spine by page count. Results are cached in .cache/ so rebuilds are fast.
//
// Optional per-book overrides in books.json:
//   "coverId": 123   — use a specific Open Library cover (if the search picks the wrong edition)
//   "coverFile": "books/x.png" — use your own cover image from src/assets/images/
//   "color": "#hex"  — force the spine color
//   "spineTitle"     — shorter title for the spine
import Fetch from "@11ty/eleventy-fetch";
import Image from "@11ty/eleventy-img";
import sharp from "sharp";
import fs from "node:fs";

const FALLBACK_COLORS = ["#5b2a2a", "#2f4a3a", "#2c3e5c", "#6b4a2b", "#4a2f4f"];

// Open Library rejects bursts of requests, so we ask one at a time and retry a couple of times.
async function fetchWithRetry(url, options, tries = 3) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await Fetch(url, options);
    } catch (e) {
      if (attempt >= tries) throw e;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

async function lookUp(book) {
  const params = new URLSearchParams({
    title: book.title.replace(/\s*\(.*\)$/, ""),
    author: book.author.split(" & ")[0],
    limit: "1",
    fields: "cover_i,number_of_pages_median"
  });
  const result = await fetchWithRetry(`https://openlibrary.org/search.json?${params}`, { duration: "30d", type: "json" });
  return result.docs?.[0] ?? {};
}

// Picks the spine color from the cover: the most eye-catching color that covers a good chunk of it.
// Mostly-white covers use their strongest contrasting color instead (usually the title lettering).
const isWhitish = (c) => c.max > 200 && c.saturation < 0.15;

function bestColor(bins, total, { minShare, skipWhite }) {
  let best = null;
  let bestScore = 0;
  for (const bin of bins.values()) {
    const c = { r: bin.r / bin.n, g: bin.g / bin.n, b: bin.b / bin.n };
    c.max = Math.max(c.r, c.g, c.b);
    c.saturation = c.max === 0 ? 0 : (c.max - Math.min(c.r, c.g, c.b)) / c.max;
    const share = bin.n / total;
    if (share < minShare) continue;
    let score;
    if (skipWhite) {
      // Contrast mode: skip pale/washed-out colors, favor strong or dark ink
      if (isWhitish(c) || (c.max > 170 && c.saturation < 0.45)) continue;
      score = share * (0.3 + c.saturation) * (1 + (255 - c.max) / 255);
    } else {
      score = share * (0.15 + c.saturation) * (c.max > 30 ? 1 : 0.6); // favor colorful, soften pure black
    }
    if (score > bestScore) { bestScore = score; best = c; }
  }
  return best;
}

async function spineColor(image) {
  const { data } = await sharp(image).resize(80, 120, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const bins = new Map();
  for (let p = 0; p < data.length; p += 3) {
    const [r, g, b] = [data[p], data[p + 1], data[p + 2]];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4); // group similar colors
    const bin = bins.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    bin.n++; bin.r += r; bin.g += g; bin.b += b;
    bins.set(key, bin);
  }
  const total = data.length / 3;
  let best = bestColor(bins, total, { minShare: 0.04, skipWhite: false });
  if (!best || isWhitish(best)) best = bestColor(bins, total, { minShare: 0.003, skipWhite: true });
  if (!best) return "#ece3d2"; // nothing but white: cream paper
  return "#" + [best.r, best.g, best.b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("");
}

// Downloads the cover once (cached), makes small WebP/JPEG copies in _site/img, and reads its main color.
async function processCover(book, coverId) {
  let image;
  if (book.coverFile) {
    // Own image: flatten any transparency onto white and trim the empty border around it
    image = await sharp(fs.readFileSync(new URL(`../assets/images/${book.coverFile}`, import.meta.url)))
      .flatten({ background: "#ffffff" })
      .trim({ threshold: 20 })
      .toBuffer();
  } else {
    image = await fetchWithRetry(`https://covers.openlibrary.org/b/id/${coverId}-L.jpg`, { duration: "*", type: "buffer" });
  }
  const color = await spineColor(image);
  const formats = await Image(image, { widths: [240, 480], formats: ["webp", "jpeg"], outputDir: "_site/img/", urlPath: "/img/" });
  const srcset = (list) => list.map((f) => f.srcset).join(", ");
  return { color, webp: srcset(formats.webp), jpeg: srcset(formats.jpeg), src: formats.jpeg[0].url };
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Light covers get dark ink on the spine, dark covers get gold lettering.
const inkFor = (hex) => (luminance(hex) > 0.55 ? "#2a1d12" : "#f1dfb0");

export default async function () {
  // Read on every build (not once at import) so edits to books.json show up in `npm run dev`
  const books = JSON.parse(fs.readFileSync(new URL("./books.json", import.meta.url)));
  const all = [];
  for (const [i, book] of books.entries()) {
    let found = {};
    try {
      found = await lookUp(book);
    } catch (e) {
      console.warn(`[shelf] Open Library lookup failed for "${book.title}"`);
    }

    const coverId = book.coverId ?? found.cover_i;
    let cover = null;
    if (coverId || book.coverFile) {
      try {
        cover = await processCover(book, coverId);
      } catch (e) {
        console.warn(`[shelf] Couldn't get the cover for "${book.title}" — using a plain spine`);
      }
    }
    const color = book.color ?? cover?.color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length];
    const pages = found.number_of_pages_median ?? 300;

    all.push({
      ...book,
      id: i,
      cover,
      color,
      ink: inkFor(color),
      nearBlack: luminance(color) < 0.25, // these turn cream in dark mode so they don't vanish into the wall
      spineTitle: book.spineTitle ?? book.title.replace(/\s*\(.*\)$/, ""),
      spineAuthor: book.author.split(" & ")[0].split(" ").pop(),
      width: Math.round(Math.min(64, Math.max(34, 22 + pages / 14))), // thicker book, wider spine
      height: 200 + ((book.title.length * 7) % 30) // base height in px; long titles grow the spine past this
    });
  }
  return {
    all,
    reading: all.filter((b) => b.status === "reading"),
    read: all.filter((b) => b.status === "read")
  };
}
