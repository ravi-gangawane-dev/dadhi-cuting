# 04 — Component Inventory

**Date:** 2026-12-19

| Component | Path | Figma element | Action in this pass | Status |
|---|---|---|---|---|
| App shell | `src/app/app.html`, `src/app/app.ts` | Authenticated desktop/mobile frame | Added shell visibility rule, sidebar mount, main offset class | Implemented |
| Workspace sidebar + mobile bar | `src/app/shared/components/app-sidebar/*` | Dark sidebar (16 items), mobile top bar with `Menu` | New shared component; route + feature permission filtering; active-state logic | Implemented |
| Mobile bottom navigation | `src/app/shared/components/bottom-navigation/*` | `Home / POS / Clients / More` | Rebuilt as text navigation; kept `More options` accessible name and menu sheet | Implemented |
| Page header | `src/app/shared/components/app-header/*` | Eyebrow + page title | Added `eyebrow` input; new layout; kept back action and language toggle | Implemented |
| Buttons | `.dc-button`, `.dc-outline`, `.dc-danger`, `.dc-text-button` in `styles.css` | Gold primary, outline, danger, text link | Restyled with Figma tokens and 54 px height | Implemented |
| Form fields / search | `.dc-field`, `.dc-search` | Inputs and labels | Restyled (48 px, 8 px radius, border, focus ring) | Implemented |
| Cards / list cards / list rows | `.dc-card`, `.dc-list-card`, `.dc-list-row`, `.dc-summary`, `.dc-revenue` | White card, light rows, flat summary | Implemented | Implemented |
| Chips / filters | `.dc-chips`, `.dc-chip` | Segmented pill filters | Restyled (gold active state) | Implemented |
| Badges / status | `.dc-status`, status-badge component | Status text | Tokens applied | Implemented (token-level) |
| Dialogs | `src/app/shared/components/custom-dialog/*` | Not shown separately in ZIP | Recoloured through tokens; unchanged behaviour | Implemented (token-level) |
| Toast | `src/app/shared/components/toast/*` | Not shown separately | Uses updated tokens | Implemented (token-level) |
| More menu sheet | `src/app/shared/components/more-menu-sheet/*` | Mobile `More` destination | Opened by `Menu` and `More`; unchanged routes | Implemented |
| Charts | `src/app/shared/components/chart-container/*` | Not shown separately | Rebuilt as SVG line + area; improves dashboard and reports | Implemented |
| Stat cards, transaction cards, customer/employee/service cards | `src/app/shared/components/*` | Supporting cards | Inherit new tokens automatically | Implemented (token-level) |
| Icon component | `src/app/shared/components/icon/*` | Figma uses text mostly | Kept for back, bell and existing controls | Kept |
| File upload / form input | `src/app/shared/components/*` | Not in ZIP | Inherit tokens; no behaviour change | Kept |
| Login screen | `src/app/features/login/*` | Authentication/Login | Split dark hero + white card; mobile card only | Implemented |
| Dashboard | `src/app/features/dashboard/*` | Dashboard/Business overview | Overview row card + `View reports` button + existing trend chart + password form | Implemented |
| Salon profile | `src/app/features/settings/salon-profile/*` | Salon Profile/Profile overview | Read-only overview rows + `Edit profile` toggle; existing edit form kept | Implemented |
| Other MVP screens | `src/app/features/**` | Module screens | Header eyebrow/title updated, tokens applied globally | Partially implemented |

## Reusable Components Count

- 1 new shared shell component (`app-shell-nav`) with 3 files.
- 6 shared components updated (app header, bottom navigation, chart container, app shell, login, dashboard).
- All existing 20+ shared components continue to work through token remapping.
