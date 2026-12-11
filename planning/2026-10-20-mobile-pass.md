# Mobile Pass — 2026-10-20

Roadmap item 1 (see `2026-09-27-roadmap.md`). Goal: every page looks right on a phone with no sideways scrolling, without changing the desktop look.

Checked with phone emulation at 390px (iPhone). Will also check 360px (small Android) and 768px (tablet).

## Issues and fixes

### 1. Books table is cramped
**Problem:** On a phone the table keeps three fixed-width columns; the rating column takes 9rem, so book and author columns get squeezed and words break mid-letter ("Alchem-ist", "Isaacso-n").

**Fix (recommended): compact table on phones**
- Let columns size to their content on small screens instead of fixed widths
- Shrink the rating column to fit just the number; shorten the header "Rating (X/5)" → "Rating"
- Slightly smaller text and padding in the table on phones
- Only break words if a single word truly can't fit

*Alternative:* turn each row into a stacked card on phones. Skipped for now because roadmap item 9 (Book shelf with cover art) will replace the table anyway.

**Files:** `src/css/main.css` (table rules + phone media query), `src/content/books.md` (header text)

### 2. Cooking page scrolls sideways
**Problem:** `.recipe-image` is a fixed 360px wide; inside the card padding that's wider than a phone, so the whole page is 28px too wide.

**Fix:** image fills the available width up to 360px, keeps its 3:2 shape.

**Files:** `src/css/main.css`

### 3. Nav wraps onto two lines
**Problem:** Six links + the ☾ toggle don't fit on one line at 390px, so "Contact" and the toggle drop to a second row.

**Fix (recommended): two clean rows on phones**
- Row 1: "Jay Jivandas" on the left, ☾ toggle on the right
- Row 2: all six links on one line with tighter spacing
- Desktop unchanged

*Alternative:* hamburger menu (☰). More code and JavaScript, and hides the links behind a tap — not worth it for six links.

**Files:** `src/_includes/partials/nav.njk` (move the toggle next to the name), `src/css/main.css`

### 4. Resume on iPhone
**Problem:** The embedded PDF works in Chrome, but iPhone Safari only shows the first page and it can't be scrolled.

**Fix:** on phones, hide the embedded viewer and show two buttons: "View PDF" (opens it full-screen in a new tab) and "Download PDF". Desktop keeps the embedded viewer.

**Files:** `src/resume/index.njk`, `src/css/main.css`

### 5. General phone polish (found during the sweep)
- Tap targets at least 44px tall (Apple's guideline): recipe tabs and the ☾ toggle are ~32px today
- Section cards: reduce inner padding on phones (24px → 18px) to give text more room
- Re-check every page at 360/390/768px in light **and** dark mode

**Files:** `src/css/main.css`

## How we'll verify
1. Screenshot every page at 360, 390, and 768px, light + dark, **before and after**
2. Overflow check reports zero pages wider than the screen
3. Desktop screenshots before/after should look the same
4. You test locally (`npm run dev`) — including on your actual phone (same Wi-Fi, open the Mac's local network address on port 8080)
5. Push only after your OK

## Summary of files touched
| File | Changes |
|---|---|
| `src/css/main.css` | Table, recipe image, nav layout, resume buttons, tap targets, phone padding |
| `src/_includes/partials/nav.njk` | Move toggle next to the name |
| `src/resume/index.njk` | "View PDF" button + hide embed on phones |
| `src/content/books.md` | Header "Rating (X/5)" → "Rating" |
