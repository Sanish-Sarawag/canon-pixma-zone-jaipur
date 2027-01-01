# Canon PIXMA Zone Jaipur — Client confirmation list

Everything on this list is marked `// PENDING CLIENT` in the code.
**No unverified fact or number goes live until Arpit sir confirms it.**
Send answers back; we drop them in and the site is launch-ready.

---

## 1. Tagline  (`src/lib/site.js` → `SITE.tagline`)
Current draft: **"Rajasthan's Best Printer Solution Provider"**

"Best" is a superlative the brief won't let go live without a supporting
fact (an award, a rating, a sales rank). Either:
- [ ] give us one supporting fact we can cite, **or**
- [ ] approve the safe fallback already in the code:
      **"Rajasthan's Trusted Printer Solution Provider"**

## 2. Shop timings  (`SITE.hours`)
Current draft: **Mon–Sat 10:00–19:00 · Sun 11:00–13:00**
- [ ] confirm these are the real hours, or send the correct ones.

## 3. Email  (`SITE.email`)
Current placeholder: **hello@canonpixma-jaipur.in** (not verified)
- [ ] confirm the real shop email, or say "use WhatsApp only" and we drop the field.

## 4. Prices for the no-MRP products  (`src/data/products.js`)
These currently show **"Price on request / Get price on WhatsApp"** until a
number is confirmed. Please send MRPs (or tell us to leave them as "on request"):

| Product | Note |
|---|---|
| G3X30 | new model added with the latest image batch — no price yet |
| SELPHY QX20 | no price in the current sheet |
| DR-C225 II · DR-C240 · DR-C340/C350 · DR-F120 | scanners, prices pending |
| DR-S250N · DR-S350NW · DR-M160II · DR-M1060II | scanners, prices pending |
| DR-G2090/2110/2140 · P-208II · P-215II | scanners, prices pending |
| ScanFront 400 · CR-120/120UV · CR-190i II · FBSU-102 | scanners/cheque, prices pending |
| All 30 imagePROGRAF / plotWAVE plotter models | on-request, client prices pending |

## 5. Trust strip  (`src/lib/site.js` → `TRUST_POINTS`)
Draft claims shown on the homepage:
- "Authorised Canon PIXMA Zone" (sourced via Canon India's authorised dealer network)
- "100% genuine Canon" (sealed at source)
- "Full Canon India warranty"
- "In-house service" (installation, repair & AMC at the Jaipur shop)
- [ ] confirm each is accurate, or tell us which to soften / remove.

## 6. FAQ answers  (`src/lib/site.js` → `FAQS`)
Five drafted answers are live (genuine Canon, warranty, delivery outside
Jaipur, GST bill, old-printer exchange).
- [ ] read the drafts; approve or rewrite the wording before launch.
- [ ] especially: **exchange policy** — "we accept old printers as exchange"
      is a claim; confirm the shop actually does this.

## 7. Analytics + tracking  (`index.html`)
Two placeholder IDs must be replaced before launch:
- [ ] Google Analytics 4 measurement id (currently `G-XXXXXXX`)
- [ ] Meta Pixel id (currently `0000000000`)
- [ ] confirm the `sitemap.xml` (229 URLs) gets submitted to Google Search Console

## 8. Services  (`src/lib/site.js` → `SERVICES`)
Four services with WhatsApp booking copy: **installation, repair, AMC,
same-day Jaipur delivery.**
- [ ] confirm all four are offered, and that "same-day delivery across Jaipur"
      is a promise we can keep for in-stock items.

---
Once 1–4 are answered, the site is content-complete. 5–8 are launch-gates
(the brief says no unverified claim goes live, but none block the build).
