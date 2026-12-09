# Novus Driving School — Sitemap, Design System & Local SEO Strategy

**Project Directory:** `E:\NOVUS DRIVING SCHOOL`  
**Target Stack:** React + TypeScript + Vite (Frontend) · Node.js + Express.js (REST API) · SQLite (`better-sqlite3`)

---

## 1. Visual Design System (Derived from Verified NOVUS Brand Identity)

| Token | Value | Role |
| :--- | :--- | :--- |
| `--brand-navy` | `#020A2E` | Primary authority colour (Logo `OVUS`, hero surfaces, headers, footer, primary headings) |
| `--brand-navy-elevated` | `#0F1A47` | Dark cards, admin sidebar, gradient depth |
| `--brand-crimson` | `#BB0F0D` | Primary CTA accent (Logo `N`, Book Now buttons, key badges, hover `#960B0A`) |
| `--accent-amber` | `#D97706` | 5.0★ review stars, subtle editorial nod to the orange Renault Captur manual fleet |
| `--accent-emerald` | `#0E7C5B` | Verified first-time pass badges, availability tags, form success states |
| `--surface-white` | `#FFFFFF` | Primary page canvas, high-contrast cards, logo backdrop |
| `--surface-stone` | `#F7F8FA` | Soft alternating section surface evoking Yorkshire limestone clarity |
| `--surface-tint` | `#EEF1F6` | Subtle UI containers, search bars, stat panels |
| `--border-subtle` | `#DCE1EB` | Crisp 1px hairlines for cards, tables, and form inputs |
| `--text-body` | `#334155` | High-legibility charcoal body copy (WCAG AAA on white) |
| `--text-muted` | `#64748B` | Captions, metadata, breadcrumbs, helper text |

**Typography:**
- **Headings / Display:** `Plus Jakarta Sans` (Weights 600, 700, 800; tight `-0.025em` tracking for crisp agency polish)
- **Body / UI / Data Tables:** `Inter` (Weights 400, 500, 600; tabular numerals `font-variant-numeric: tabular-nums` for phone numbers, distances, hours, and KPIs)

---

## 2. Proposed Complete Website Sitemap

```text
/                                              Home (Brand Hero, Fleet, Services, Knaresborough Focus, 20 km Map, Reviews)
├── /about/                                    About Novus Driving School (Leeds Rd HG2 Base, Instructor, Dual Fleet, Safety)
├── /driving-lessons/                          Driving Lessons Hub (Manual vs. Automatic Matrix, Syllabus, Packages)
│   ├── /driving-lessons/manual-driving-lessons/       [Confirmed] Orange Renault Captur Manual Tuition
│   ├── /driving-lessons/automatic-driving-lessons/    [Confirmed] White Vauxhall Corsa Automatic Tuition
│   ├── /driving-lessons/beginner-driving-lessons/     [Confirmed] Complete Beginner Learner Programme
│   ├── /driving-lessons/refresher-driving-lessons/    [Confirmed] Refresher Lessons for Licence Holders
│   ├── /driving-lessons/nervous-driver-lessons/       [Client Confirm] Calm, Patient Support for Anxious Learners
│   └── /driving-lessons/driving-test-preparation/     [Client Confirm] Knaresborough Driving Test Centre Prep
├── /areas-we-cover/                           20 km Coverage Hub (Interactive Radius Map, Postcode Search, Rings)
│   ├── /areas-we-cover/harrogate/             [Tier 1] 1.19 km NNW · HG1 / HG2
│   ├── /areas-we-cover/oatlands/              [Tier 1] 0.86 km SE  · HG2
│   ├── /areas-we-cover/hookstone/             [Tier 1] 1.46 km ENE · HG2
│   ├── /areas-we-cover/rossett/               [Tier 1] 1.57 km SW  · HG2
│   ├── /areas-we-cover/harlow-hill/           [Tier 1] 1.75 km W   · HG2
│   ├── /areas-we-cover/pannal/                [Tier 1] 2.66 km S   · HG3
│   ├── /areas-we-cover/jennyfield/            [Tier 1] 3.10 km NW  · HG3
│   ├── /areas-we-cover/starbeck/              [Tier 1] 3.01 km NE  · HG1 / HG2
│   ├── /areas-we-cover/bilton/                [Tier 1] 3.15 km N   · HG1
│   ├── /areas-we-cover/killinghall/           [Tier 1] 4.89 km NNW · HG3
│   ├── /areas-we-cover/knaresborough/         [Tier 1] 5.34 km ENE · HG5 (Test Centre Hub)
│   ├── /areas-we-cover/wetherby/              [Tier 1] 11.47 km SE · LS22
│   ├── /areas-we-cover/otley/                 [Tier 1] 13.40 km SW · LS21
│   ├── /areas-we-cover/boston-spa/            [Tier 1] 14.51 km SE · LS23
│   ├── /areas-we-cover/boroughbridge/         [Tier 1] 15.49 km NE · YO51
│   ├── /areas-we-cover/ripon/                 [Tier 1] 17.11 km N  · HG4
│   └── ... (+ 29 Tier 2 Villages & 31 Tier 3 Client-Review Locations <= 20 km in SQLite)
├── /reviews/                                  Verified Student Reviews (5.0★ Google + Facebook, Owner Replies)
├── /faqs/                                     Categorised FAQs (Searchable Accordion)
├── /contact/                                  Contact Us (Verified NAP, Hours, Map, 6-Field Enquiry Form)
├── /book-lessons/                             Book Driving Lessons / Get a Quote (8-Field Booking Request Form)
├── /privacy-policy/                           UK GDPR Privacy Policy
├── /terms-and-conditions/                     Lesson & Website Terms and Conditions
├── /cookie-policy/                            Cookie Policy & Preferences
└── /admin/                                    Protected Admin CMS Dashboard (19 Modules, Auth-Guarded)
```

---

## 3. Local SEO & 20 km Geo-Targeting Architecture

### Centre Point & Haversine Verification
- **Anchor Coordinates:** `53.9820173, -1.5358488` (`Leeds Rd, Harrogate HG2 8AY`)
- **Formula:** Mean-Earth IUGG Haversine (`R = 6,371.0088 km`), straight-line distance strictly `<= 20.00 km`.
- **Verified Inventory Files:**
  - `E:\NOVUS DRIVING SCHOOL\seo\20km-location-inventory.csv` (90 audited: 76 eligible, 14 York-area brief examples excluded)
  - `E:\NOVUS DRIVING SCHOOL\seo\keyword-research-matrix.csv` (Core, Service, and Tier 1/2 Location keyword map)

### Anti-Doorway Unique Content Standards
Every published location landing page (`/areas-we-cover/<slug>/`) must satisfy all 19 on-page SEO & quality criteria:
1. Unique `<title>` and `<meta name="description">` tailored to the town/suburb and postcode.
2. Single semantic `<h1>` and clean `<h2>`/`<h3>` outline.
3. Original local introduction citing genuine road features (e.g., Harrogate's Empress Roundabout & Leeds Rd A61; Knaresborough's St James Business Park, Halfpenny Lane mini-roundabouts & A658 bypass; Wetherby's A1(M) slip roads & town centre one-way links; Otley's hilly residential streets & A660/A658 junctions).
4. Accurate disclosure of real headquarters (`Leeds Rd, Harrogate HG2 8AY`) — **zero fake branch offices**.
5. Location-specific FAQs, nearby-community cross-links (calculated by proximity in SQLite), and internal links to confirmed driving lesson services.
6. Valid `DrivingSchool` + `BreadcrumbList` + `FAQPage` JSON-LD structured data, canonical link, dynamic XML sitemap inclusion, and responsive WebP imagery.

### Phased Publishing Recommendation
- **Launch Wave (Tier 1 — 16 Pages):** Harrogate, its 9 core suburbs/inner villages (Oatlands, Hookstone, Rossett, Harlow Hill, Pannal, Jennyfield, Starbeck, Bilton, Killinghall), Knaresborough, and the 5 primary surrounding market towns/city (Wetherby, Otley, Boston Spa, Boroughbridge, Ripon) — subject to client pickup confirmation.
- **Expansion Wave (Tier 2 — 29 Pages):** Established North & West Yorkshire villages (e.g., Beckwithshaw, Follifoot, Scotton, Scriven, Ripley, Spofforth, Hampsthwaite, Birstwith, Harewood, Collingham, Bramhope, Pool-in-Wharfedale, Whixley, Green Hammerton, Tockwith, Pateley Bridge).
- **Client Review Queue (Tier 3 — 31 Locations):** Stored as `draft` in SQLite Admin Location Manager; small hamlets or outer North Leeds suburbs (LS16–LS20) can be published only if Novus confirms pickup coverage and sufficient unique local road guidance.
