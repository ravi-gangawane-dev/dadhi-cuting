# 11 — Known Issues

**Date:** 2026-12-19

| ID | Severity | Area | Issue | Suggested next step |
|---|---|---|---|---|
| FIGMA-KI-01 | High | Visual fidelity | No compared screen reached the 99% visual similarity target. Average is 93.20%; lowest is 88.69%. | Decide with the product owner whether live data may differ from the static wireframes; compare static regions separately. |
| FIGMA-KI-02 | High | Scope | 59 of 72 Figma sub-screens (steps such as Split payment, Partial payment, Closing review, Expense categories, report sub-views, Role Management screens) were not built as separate screens. Existing one-page flows were kept to protect usability and tests. | Approve a screen-by-screen build list if separate screens are required. |
| FIGMA-KI-03 | Medium | Role Management | No dedicated Figma-style Role Management screen. Capability logic exists in the app. | Add UI only after scope approval. |
| FIGMA-KI-04 | Medium | Responsive | No Figma tablet layouts were supplied. Tablet uses the mobile shell with wider padding. | Provide tablet references for exact layout. |
| FIGMA-KI-05 | Medium | Testing tools | `npm run lint` and `npm run test:e2e` scripts do not exist in `package.json`; lint and E2E status are "not available". | Add lint and Playwright E2E scripts. |
| FIGMA-KI-06 | Medium | Accessibility | No automated axe scan, screen-reader test, full keyboard walkthrough or zoom test. | Add axe-core and run a manual audit. |
| FIGMA-KI-07 | Medium | Hosted backend | Visual and browser tests use a deterministic API fixture. Hosted Supabase Auth, RLS and Storage were not exercised (no credentials). | Supply a test account to run live verification. |
| FIGMA-KI-08 | Low | Visual | Dashboard shows an extra functional trend chart and helper text that the Figma screen does not show. | Accept as functional addition or hide per product decision. |
| FIGMA-KI-09 | Low | Visual | The shared header shows a Back link and a language toggle that the Figma wireframes do not show (needed for existing navigation and Marathi support). | Keep for accessibility/feature parity. |
| FIGMA-KI-10 | Low | Branding | Figma screens use the brand name DADHICUTING; existing documentation also calls the product Charusadh. UI keeps DADHICUTING as in the design. | Confirm the final brand name. |
| FIGMA-KI-11 | Low | Assets | Login and shell use the Figma text wordmark; the earlier logo image is no longer shown in the login hero or profile overview. | Provide the official vector logo if an image mark is required. |
| FIGMA-KI-12 | Low | Tests | The browser harness title checks were updated from old page titles (`Salon overview`, `Reports & Insights`) to new Figma titles (`Business overview`, `Revenue report`); the bottom-bar overlap helper now ignores a hidden bar; two viewports (1280×800, 1920×1080) were added. | Keep assertions aligned with approved page titles. |
| FIGMA-KI-13 | Low | Performance | Core Web Vitals were not measured. Global CSS grew to support the new design system. | Measure Lighthouse after deployment. |
| FIGMA-KI-14 | Low | Salon Profile | The top bar (hamburger, quick search over modules, bell with unread badge, initials avatar) is now implemented on desktop. Remaining differences from the design image: rating stars are not shown (no review data), the avatar shows initials (no user photo), the cover photo is a generated salon interior (not the exact photo), and `Visit Salon Page` shows an info toast because no public salon page exists. | Add reviews, user avatar upload and a public salon page. |
| FIGMA-KI-15 | Low | Salon Profile | Email, weekly holidays and the business-information editing switch have no dedicated columns. They are stored inside the existing `salons.opening_hours` JSON field, and Description uses the existing `tagline` column, so no schema change was needed. | Add dedicated columns later if reporting needs them. |
| FIGMA-KI-16 | Low | Settings | To match the Salon Profile design, timezone and language moved out of that screen. Language still exists on Settings; a timezone field and `Update timezone` button were added to Settings. | Confirm placement. |
