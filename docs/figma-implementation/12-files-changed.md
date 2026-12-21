# 12 — Files Changed

**Date:** 2026-12-19
**Note:** No backend code, database schema, migrations or `package.json` dependencies were changed. No commit or push was made.

## Created

| File | Purpose |
|---|---|
| `src/app/shared/components/app-sidebar/app-sidebar.component.ts` | Sidebar + mobile bar component with permission/feature filtering and active state; desktop top bar with hamburger collapse, module quick search, notification badge and initials avatar |
| `src/app/shared/components/app-sidebar/app-sidebar.component.html` | Figma sidebar (16 items) and mobile top bar |
| `src/app/shared/components/app-sidebar/app-sidebar.component.scss` | Host display rule |
| `scripts/visual-regression.mjs` | Playwright visual comparison harness with deterministic fixture |
| `docs/figma-implementation/01-design-audit.md` … `13-final-implementation-report.md` | Required documentation set |
| `docs/figma-implementation/visual-regression/reference/*` | 26 reference PNG copies used for comparison |
| `docs/figma-implementation/visual-regression/actual/*` | 26 captured screenshots |
| `docs/figma-implementation/visual-regression/differences/*` | 26 difference images |
| `docs/figma-implementation/visual-regression/comparison-results.json` | Machine-readable comparison results |
| `docs/figma-implementation/evidence/*` | Build, unit, DB, browser and visual logs |
| `public/assets/images/salon-cover.jpg` | Cover image for the Salon Profile preview (generated; 1200 × 648, resized) |
| `docs/figma-implementation/visual-regression/reference/14-salon-profile-editor-design.webp` | User-supplied newer Salon Profile design (1600 × 938) |

## Modified

| File | Change |
|---|---|
| `src/styles.css` | Full Figma design system: tokens, typography, sidebar, mobile bar, bottom nav, cards, rows, buttons, inputs, chips, login layout, responsive rules |
| `src/app/app.html` | Renders `app-shell-nav` when signed in; main offset class; collapsed-sidebar class |
| `src/app/core/services/ui-state.service.ts` | `sidebarCollapsed` signal + `toggleSidebar()` for the desktop top-bar hamburger |
| `src/styles.css` | Later exact-match pass: sidebar 200 px, tokens `#181916` / `#f6f4f0` / `#282622`, desktop top bar, search, bell badge, avatar, collapsed-sidebar rules, page-head/content padding, preview cover 178 px, avatar 116 px with monogram + name, body overlap, email full-width row |
| `src/app/features/settings/salon-profile/salon-profile.component.html/.ts/.scss` | Rebuilt to newer design: logo upload tile, counters, icon fields, hours select, weekly holidays with removable chips, business-information switch, Save Profile, live preview panel; regional settings removed here |
| `src/app/features/settings/settings.component.html/.ts` | Added Salon timezone field + `Update timezone` button (preserves timezone editing after it left Salon Profile) |
| `src/app/core/services/salon-store.service.ts` | `updateSalonProfile` keeps current values for omitted fields (partial update safe) |
| `src/app/shared/models/salon.models.ts`, `src/app/core/data-access/salon-mappers.ts` | Optional `email`, `weeklyHolidays`, `businessInfoEditable` mapped from `salons.opening_hours` JSON |
| `scripts/visual-regression.mjs` | 1600 × 938 Salon Profile capture + comparison with the supplied `.webp` image; richer fixture values |
| `src/app/features/dashboard/dashboard.component.html/.ts` | Rebuilt to the newer Dashboard theme: greeting + period chips, quick actions, KPI cards, mini totals, collections bar, revenue bar chart, today's and upcoming appointments, service popularity donut, employee performance, recent transactions, password form kept |
| `src/styles.css` | Dashboard theme section (`.dash-*`): cream `#f7f3ec` canvas, brown `#7a4a2b` accents, card/table/chart/list styles, responsive grids |
| `src/app/app.ts` | `showShell` computed; imports sidebar component |
| `src/app/shared/components/app-header/app-header.component.html/.ts` | Eyebrow + title layout; kept back action and language toggle |
| `src/app/shared/components/bottom-navigation/bottom-navigation.component.html/.ts` | Text nav `Home / POS / Clients / More`; kept More menu and permissions |
| `src/app/shared/components/chart-container/chart-container.component.html` | SVG line/area chart with accessible title |
| `src/app/features/login/login.component.html` | Split hero + card login matching Figma; all reset flows kept |
| `src/app/features/dashboard/dashboard.component.html/.ts` | Business overview rows, View reports button, chart; password form kept |
| `src/app/features/settings/salon-profile/salon-profile.component.html/.ts` | Profile overview rows + Edit profile toggle; edit form kept |
| `src/app/features/customers/customers-list/customers-list.component.html` | Header eyebrow/title |
| `src/app/features/customers/customer-profile/customer-profile.component.html` | Header eyebrow/title |
| `src/app/features/employees/employees-list/employees-list.component.html` | Header eyebrow/title |
| `src/app/features/employees/employee-profile/employee-profile.component.html` | Header eyebrow/title |
| `src/app/features/services/services-list/services-list.component.html` | Header eyebrow/title |
| `src/app/features/services/add-service/add-service.component.html` | Header eyebrow/title |
| `src/app/features/payments/payments-list/payments-list.component.html` | Header eyebrow/title |
| `src/app/features/payments/collect-payment/collect-payment.component.html` | Header eyebrow/title |
| `src/app/features/payments/receipt/receipt.component.html` | Header eyebrow/title |
| `src/app/features/expenses/expenses-list/expenses-list.component.html` | Header eyebrow/title |
| `src/app/features/expenses/add-expense/add-expense.component.html` | Header eyebrow/title |
| `src/app/features/daily-closing/daily-closing.component.html` | Header eyebrow/title |
| `src/app/features/reports/reports.component.html` | Header eyebrow/title |
| `src/app/features/settings/settings.component.html` | Header eyebrow/title |
| `src/app/features/appointments/appointments.component.html` | Header eyebrow/title |
| `src/app/features/notifications/notifications.component.html` | Header eyebrow/title |
| `scripts/test-browser.mjs` | Updated title expectations to new Figma titles; hidden-bar aware overlap helper; added 1280×800 and 1920×1080 viewports |

## Follow-up: Salon Profile Design Update

| File | Change |
|---|---|
| `src/app/features/settings/salon-profile/salon-profile.component.ts` | Reworked: logo upload via `StorageService`, form validators and counters, hours presets, weekly holidays, business-info switch, live preview values, save into existing store method |
| `src/app/features/settings/salon-profile/salon-profile.component.html` | New editor card + Salon Profile Preview panel per supplied design image |
| `src/app/features/settings/salon-profile/salon-profile.component.scss` | Scoped layout and form styles |
| `src/styles.css` | Preview panel styles |
| `src/app/shared/models/salon.models.ts` | Optional `email`, `weeklyHolidays`, `businessInfoEditable` fields on `Salon` |
| `src/app/core/data-access/salon-mappers.ts` | Map profile extras from `salons.opening_hours` JSON; defaults in `emptySalon` |
| `src/app/core/services/salon-store.service.ts` | `updateSalonProfile` now writes `tagline` and the extra `opening_hours` keys |
| `src/app/shared/components/icon/icon.component.html` | Added `upload`, `save`, `eye`, `info` icons |
| `public/assets/images/salon-cover.jpg` | Generated cover image for the preview panel (1200×648, 121 KB) |
| `docs/figma-implementation/visual-regression/reference/14-salon-profile-editor-design.webp` | Copy of the supplied design image |

## Existing Uncommitted Work

The worktree already contained staged audit and Phase 1 implementation changes before this task. Those files were not reverted or staged by this pass.
