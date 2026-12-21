# 07 — Responsive Testing

**Date:** 2026-12-19
**Harness:** `scripts/test-browser.mjs` (deterministic API fixture, Edge channel, headless)
**Evidence:** `docs/figma-implementation/evidence/browser-tests.log`, `reports/figma-responsive-results.json`

## 1. Viewports Tested

| Category | Width × Height |
|---|---|
| Mobile | 320 × 568, 360 × 800, 390 × 844, 430 × 932 |
| Tablet | 768 × 1024, 1024 × 768 |
| Desktop | 1280 × 800, 1440 × 900, 1920 × 1080 |

Figma supplied only 1440 × 900 and 390 × 844. The other seven viewports are derived from the design system and the prompt requirements.

## 2. Screens Tested (18 screens × 9 viewports = 162 checks)

`01_Login`, `02_Dashboard`, `03_Add_Service`, `04_Services___Pricing`, `05_Employee_List`, `06_Employee_Profile`, `07_Customer_List`, `08_Customer_Profile`, `09_Payments`, `10_Collect_Payment`, `11_Expenses`, `12_Add_Expense`, `13_Daily_Closing`, `14_Reports___Insights`, `15_Notifications`, `16_Settings`, `17_Salon_Profile`, `18_Appointments`.

## 3. Results

| Check | Result |
|---|---|
| Total viewport checks | 162 |
| Horizontal overflow (`scrollWidth > innerWidth`) | 0 |
| Broken images | 0 |
| Last visible control covered by navigation | 0 |
| Visible text present (> 30 chars) | 162 / 162 |
| Browser console/page errors | 0 |

## 4. Responsive Behaviour Implemented

- **< 768 px:** dark mobile top bar (`DADHICUTING`, `Menu`), single-column content, bottom text navigation (`Home`, `POS`, `Clients`, `More`) with safe-area padding, 2-column service tiles.
- **768–1023 px:** mobile navigation kept, 32 px content padding, 3-column service tiles.
- **≥ 1024 px:** mobile bar and bottom navigation hidden; fixed 240 px dark sidebar shown; `main` offset by 240 px; 4-column service tiles.
- **≥ 1440 px:** content constrained to 1240 px max width.

The browser harness change: the bottom-bar overlap helper now treats a hidden bottom bar (`display: none`) as absent, because the desktop layout uses the sidebar. Two viewports (1280 × 800 and 1920 × 1080) were added to the existing array.

## 5. Limitations

- 768/1024 layouts are design-derived (no Figma tablet images).
- Screen-reader and pinch-zoom behaviour at 200%/400% were not tested.
- Core Web Vitals were not measured.
