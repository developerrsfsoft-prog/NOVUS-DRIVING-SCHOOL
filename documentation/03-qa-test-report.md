# Novus Driving School — Executed QA & Verification Report

**Executed:** 2026-12-09T09:27:11.463Z  
**Passed:** 28 / 28 checks  

| Status | Category | Test Case | Observed Result |
| :--- | :--- | :--- | :--- |
| PASS | Backend | GET /api/health | {"status":"ok","database":"connected","timestamp":"2026-12-09T09:25:51.165Z"} |
| PASS | Backend | GET /api/site verified Harrogate NAP & services | 6 services, 45 published locations |
| PASS | Security | Unauthenticated /api/admin/overview rejected (401) | HTTP 401 |
| PASS | Validation | Invalid contact enquiry rejected (400) | HTTP 400 |
| PASS | Forms/DB | Contact enquiry persisted to SQLite (201) | ID=4 |
| PASS | Forms/DB | Booking request persisted with reference code (201) | Ref=NOV-2026-3F1E |
| PASS | Auth | Admin login returns HTTP-only session cookie | admin@novusdrivingschool.co.uk |
| PASS | Admin | GET /api/admin/overview KPIs loaded | 76 verified 20km locations in DB |
| PASS | Admin/DB | Submitted enquiry visible in Admin Enquiries | QA Test Learner |
| PASS | Admin/DB | Submitted booking visible in Admin Bookings | NOV-2026-3F1E |
| PASS | Admin/DB | Admin can update enquiry status & notes | OK |
| PASS | SEO/Geo | Locations > 20 km strictly rejected by API (400) | York Test Reject is 29.91 km from Harrogate HG2 8AY, which exceeds the strict 20.0 km radius policy. |
| PASS | Database | Hot SQLite VACUUM INTO backup created on disk | novus-backup-2026-12-09T09-25-51-683Z.sqlite (536 KB) |
| PASS | SEO | GET /robots.txt allows public & blocks /admin | OK |
| PASS | SEO | GET /sitemap.xml valid with all published pages, services & locations | 63 indexed URLs |
| PASS | SEO | 100% unique SEO titles & meta descriptions across all published locations | 45 unique location titles |
| PASS | SEO/Geo | Every published location strictly <= 20.0 km from Harrogate HG2 8AY | Max distance: 18.66 km |
| PASS | Frontend | Production React bundle served cleanly at / | OK |
| PASS | Responsive | Headless Chrome render at 360x800 | 169 KB |
| PASS | Responsive | Headless Chrome render at 390x844 | 214 KB |
| PASS | Responsive | Headless Chrome render at 430x932 | 310 KB |
| PASS | Responsive | Headless Chrome render at 768x1024 | 669 KB |
| PASS | Responsive | Headless Chrome render at 1366x768 | 692 KB |
| PASS | Responsive | Headless Chrome render at 1920x1080 | 830 KB |
| PASS | Pages | Headless Chrome render of /areas-we-cover/knaresborough | 480 KB |
| PASS | Pages | Headless Chrome render of /areas-we-cover | 58 KB |
| PASS | Pages | Headless Chrome render of /book-lessons | 172 KB |
| PASS | Pages | Headless Chrome render of /admin/login | 323 KB |

## Chrome DevTools Protocol (CDP) Mobile & Desktop Overflow Audit

| Status | Viewport | Emulation | Measured `scrollWidth` vs `innerWidth` |
| :--- | :--- | :--- | :--- |
| PASS | `360 x 800` | Mobile (`2x` DPR) | `360px <= 360px` (0px horizontal overflow) |
| PASS | `390 x 844` | Mobile (`2x` DPR) | `390px <= 390px` (0px horizontal overflow) |
| PASS | `430 x 932` | Mobile (`2x` DPR) | `430px <= 430px` (0px horizontal overflow) |
| PASS | `768 x 1024` | Tablet | `753px <= 768px` (0px horizontal overflow) |
| PASS | `1366 x 768` | Laptop | `1351px <= 1366px` (0px horizontal overflow) |
| PASS | `1920 x 1080` | Desktop | `1905px <= 1920px` (0px horizontal overflow) |
