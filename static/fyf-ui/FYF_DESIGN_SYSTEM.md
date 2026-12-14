# Fund Your Freedom — Master Design System & Compliance Protocol (v1.0)

**Purpose:** Every website, subdomain, calculator, storybook portal, or page under `fundyourfreedom.in` MUST follow this protocol. Upload this document at the start of any build or redesign session, and link the `fyf-ui/` module folder in the project.

---

## 1. Brand Identity
- **Master Brand:** Fund Your Freedom
- **Tagline (EN):** Win Back Your Tomorrows.
- **Tagline (HI):** अपने आने वाले कल को फिर से जीतें।
- **Pull-Quote (EN):** Save for the life you want to choose, not the one you have to endure.
- **Pull-Quote (HI):** उस जीवन के लिए बचत करें जो आप जीना चाहते हैं, उसके लिए नहीं जिसे बस निभाना पड़े।
- **Logo Assets (`fyf-ui/assets/`):**
  - Light headers / light surfaces: `logo.webp` (forest teal FYF tree + amber sun, transparent background)
  - Dark footers / dark surfaces: `logo-light.webp` (warm ivory FYF tree + amber sun, transparent background)
  - Browser icons: `favicon.png` (64×64) and `apple-touch-icon.png` (180×180)
- **Voice:** First-person singular ("I", "my" / "मैं", "मेरा") — solo practice led by **Akhilesh Gururani**. Never mix first-person and third-person on the same page.

---

## 2. Color Tokens (`tokens.css`)
| Token | Hex | Usage |
|---|---|---|
| `--fyf-paper` | `#FAF7F2` | Primary page background |
| `--fyf-card` | `#FFFFFF` | Card and calculator surfaces |
| `--fyf-soft` | `#F4EFE6` | Alternating bands, shaded highlight boxes, result panels |
| `--fyf-ink` | `#122B25` | Headings, top regulatory strip, footer background |
| `--fyf-body` | `#3D524C` | Body copy |
| `--fyf-muted` | `#5B6E68` | Captions, metadata, helper notes |
| `--fyf-line` | `#E4DDD0` | 1px subtle borders and dividers |
| `--fyf-teal` | `#0F766E` | Primary buttons, accents |
| `--fyf-teal-dark` | `#0B4F4A` | Hover states, links, CTA text |
| `--fyf-teal-soft` | `#E6F4F1` | Badges, icon backgrounds, checkmarks |
| `--fyf-amber` | `#D97706` | Section kickers, highlight tags, focus rings |
| `--fyf-amber-soft` | `#FCEFD9` | Warm icon tiles |

## 3. Typography
- **Headings:** `Fraunces` (with `Noto Serif Devanagari` fallback for Hindi).
- **Body & UI:** `Noto Sans` (with `Noto Sans Devanagari` for Hindi). Base size `17px`, line-height `1.68`.

---

## 4. Component Uniformity Rules (`components.css`)
1. **Uniform Card Grids (`.fyf-grid-3.fyf-grid-uniform`):**
   - Every card in a row MUST use the 5-track CSS Subgrid layout:
     1. Top row (icon + badge)
     2. Heading (`h3`)
     3. Description (strictly **2–3 concise lines**, balanced across siblings)
     4. Shaded highlight box (`.fyf-highlight`, minimum height `76px`, aligned horizontally across every card in the row)
     5. Bottom action link (`.fyf-cta-link`)
2. **Short Clickable CTAs (Mandatory):**
   - Never print raw domain URLs (e.g., `Try math.fundyourfreedom.in →`) as button or card CTA text.
   - Always use crisp 1-word action verbs: **Explore →**, **Read →**, **Try →**, **Browse →**, **Visit →** (Hindi: **देखें →**, **पढ़ें →**, **आज़माएँ →**).
3. **Checklists & Bullets:** Use `.fyf-checklist` for feature/checklist items so every subdomain renders identical teal circular checkmarks.
4. **Callouts:** Use `.fyf-callout` (teal left border) for key notes and `.fyf-callout.fyf-callout-amber` for transparency/compliance notes.
5. **Calculators (`math.fundyourfreedom.in`):** Wrap every calculator inside `.fyf-calc-shell`, use `.fyf-input` for inputs, and `.fyf-result-box` + `.fyf-result-value` for outputs.

---

## 5. SEBI / AMFI Compliance Protocol (Non-Negotiable)
- **Registration Data (`compliance.json`):**
  - Name: **Akhilesh Gururani** — AMFI-registered Mutual Fund Distributor
  - ARN: **ARN-76668** (Valid till **[see fundyourfreedom.in/fyf-ui/compliance.json]**) · EUIN: **E-136766**
  - Verify link: `https://www.amfiindia.com/locate-distributor`
  - Grievances: `https://scores.sebi.gov.in/` and `https://smartodr.in/`
- **Required on Every Subdomain:** Top regulatory strip + standard warning (*"Mutual Fund investments are subject to market risks, read all scheme related documents carefully."*) + ARN/EUIN/validity footer.
- **Banned Phrases (Must Fail Build Lint):** `unbiased`, `guaranteed`, `assured return(s)`, `financial planning`, `financial advisor/adviser`, `wealth manager`, `expected return/outcome`, `best fund(s)`, `goal-based investing`, `rebalancing`, `tax planning`.

---

## 6. How to Connect Any Subdomain to `fyf-ui/`
Copy the `fyf-ui/` folder into the subdomain's `static/` (Hugo) or root directory (HTML/JS), then add:
```html
<link rel="stylesheet" href="/fyf-ui/tokens.css">
<link rel="stylesheet" href="/fyf-ui/components.css">
```
For non-Hugo sites (such as `math.fundyourfreedom.in`), add `<div id="fyf-header" data-active="tools"></div>` at the top of `<body>`, `<div id="fyf-footer"></div>` at the bottom, and load `<script src="/fyf-ui/fyf-chrome.js" defer></script>`.
