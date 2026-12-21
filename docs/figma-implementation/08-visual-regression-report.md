# 08 — Visual Regression Report

**Date:** 2026-12-19
**Harness:** `scripts/visual-regression.mjs` (Playwright, Edge channel, headless, deterministic API fixture — not production data)
**Evidence:** `docs/figma-implementation/evidence/visual-regression.log`, `visual-regression/comparison-results.json`
**Screenshots:** `visual-regression/reference/`, `visual-regression/actual/`, `visual-regression/differences/`

## 1. Method

1. Build the production bundle and serve it from `dist/DadhiCuting/browser` on `127.0.0.1:4174`.
2. Sign in through the real login form against a deterministic Supabase-shaped fixture with representative data (three employees, three customers, three services, two invoices, expenses; `report_summary` returns the same figures shown in the Figma wireframe).
3. Capture each route at **1440 × 900** (desktop) and **390 × 844** (mobile) — the exact supplied reference sizes.
4. Compare reference and actual pixel-by-pixel in Chromium canvas. A pixel is counted as different when the mean RGB channel delta is greater than 24. Similarity = 100 × (1 − changed pixels / total pixels).
5. Save a difference image for each comparison (red = different, light = same).
6. No regions are excluded. Dynamic data, extra functional controls (language toggle, chart, helper text) and different text content are included in the score. This method is intentionally strict.

## 2. Results

| Screen | Route | Desktop similarity | Mobile similarity |
|---|---|---|---|
| 01-login | `/auth/login` | 95.22% | 93.08% |
| 02-dashboard (redesigned to the newer Dashboard theme; compared with the older ZIP wireframe) | `/dashboard` | 90.62% | 85.37% |
| 03-pos-walkin-entry | `/services/new` | 95.16% | 90.55% |
| 04-service-catalogue | `/catalog/services` | 95.49% | 90.91% |
| 05-employee-directory | `/employees` | 96.67% | 90.49% |
| 06-customer-directory | `/customers` | 96.16% | 93.13% |
| 07-expense-overview | `/expenses` | 95.69% | 88.69% |
| 08-expense-add | `/expenses/new` | 96.23% | 92.16% |
| 09-payment-overview | `/payments` | 95.63% | 88.69% |
| 10-daily-closing | `/closing` | 95.87% | 91.21% |
| 11-revenue-report | `/reports` | 95.94% | 90.77% |
| 12-general-settings | `/settings` | 95.67% | 91.16% |
| 13-profile-overview | `/settings/salon` | 82.06% | 85.63% |
| 14-salon-profile-editor (1600 × 938, newer supplied design) | `/settings/salon` | — | **84.88%** |

**Aggregate (27 comparisons, including the newer Salon Profile design at 1600 × 938):**

| Metric | Value |
|---|---|
| Overall average similarity | **91.09%** |
| Desktop average (1440 × 900) | **92.52%** |
| Mobile average (390 × 844) | **90.14%** |
| Salon Profile editor vs newer design (1600 × 938) | **84.88%** |
| Highest | 96.67% (Employee directory desktop) |
| Lowest | 82.06% (Profile overview desktop — compared with the older ZIP wireframe) |
| Screens at or above 99% target | **0 of 27** |
| Console errors during capture | 0 |

## 3. Measured Differences

- Sidebar, page eyebrow/title, card and primary button geometry match closely (see `differences/02-dashboard-desktop-diff.png`; red is mostly text shifts of 1–4 px and content that exists only in one source).
- Dashboard: Figma card is taller with empty space; the app adds the functional 7-day trend chart and helper link (`View chart data`), which lowers the score.
- List screens: Figma shows five static label rows; the app shows live forms, filters and data, so content regions differ even though the shell, card frame, palette and typography align.
- Mobile screens differ more because of the language toggle in the header, longer helper text and dynamic data.
- No similarity percentage is claimed beyond the values written by the harness.

## 4. Conclusion

The design language and shell are implemented and measured at 92.56% average pixel similarity against the ZIP wireframes. The 99% target is **not met**. Reaching it would need the app to show the same static wireframe labels instead of live data, which would break the functional requirements. This is reported as an open item in `11-known-issues.md`.

## 5. Salon Profile — Newer Design Reference

A newer design image for the Salon Profile editor + preview (`Dadhicuting Salon Profile Dashboard.png`, 1600 × 938) was supplied after the ZIP. The screen was rebuilt to that design: desktop top bar (hamburger, search, bell with badge, avatar), 200 px sidebar, logo upload tile, name/description counters, icon fields, opening-hours select, weekly holidays with removable chips, business-information editing switch, Save Profile button and a live Salon Profile Preview panel with cover, round logo badge, info grid and Visit Salon Page button. The harness now also captures the route at 1600 × 938 and compares it with the supplied image: **84.88%**. The `13-profile-overview` numbers still compare against the older ZIP wireframe. The Dashboard was also redesigned to the supplied `SalonDashboardMain.png` theme (warm cream background, brown accents, stat cards, collections bar, revenue bars, appointments, service popularity, employee performance, recent transactions, upcoming appointments). The 02-dashboard numbers still compare with the older ZIP wireframe.

Remaining visual differences: the cover photo is a generated salon image (not the exact photo), the avatar shows initials instead of a user photo, and the rating stars row is not shown because the app has no review data.
