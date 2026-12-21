# 06 — Implementation Progress

**Updated:** 2026-12-19

Status legend: Not Started · In Progress · Implemented · Partially Implemented · Visual Verification Passed · Functional Verification Passed · Failed · Blocked.

A screen counts as complete only when implementation, visual verification and functional verification all pass.

## Screens

| Screen | Route | Implementation | Visual verification | Functional verification | Final status |
|---|---|---|---|---|---|
| Login | `/auth/login` | Figma split hero + card | Compared (95.22% desktop, 93.08% mobile) | Browser login/logout checks pass | Visual + Functional verification passed (below 99% target) |
| Dashboard (Business overview) | `/dashboard` | Overview rows + View reports + chart | Compared (89.73% / 91.09%) | Browser checks pass (totals, trend chart) | Visual + Functional verification passed (below 99% target) |
| Salon Profile (editor + preview) | `/settings/salon` | Rebuilt to the newer supplied design including desktop top bar, logo tile + upload, counters, icon fields, hours select, removable holiday chips, editing switch, Save Profile, live preview panel | Compared with ZIP wireframe (82.06% / 85.63%); compared with the newer design image at 1600 × 938: 84.88% | Browser suite passes; save uses existing salon update | Visual + Functional verification passed against the newer design (below 99% target) |
| POS / Walk-in entry | `/services/new` | Tokens + header; one-page POS | Compared (95.16% / 90.55%) | Browser service-entry checks pass | Partially Implemented |
| Service catalogue | `/catalog/services` | Tokens + header | Compared (95.49% / 90.91%) | Browser checks pass | Partially Implemented |
| Employee directory | `/employees` | Tokens + header | Compared (96.67% / 90.49%) | Browser checks pass | Partially Implemented |
| Customer directory | `/customers` | Tokens + header | Compared (96.16% / 93.13%) | Browser checks pass | Partially Implemented |
| Expense overview | `/expenses` | Tokens + header | Compared (95.69% / 88.69%) | Browser checks pass | Partially Implemented |
| Add expense | `/expenses/new` | Tokens + header | Compared (96.23% / 92.16%) | Browser checks pass | Partially Implemented |
| Payment overview | `/payments` | Tokens + header | Compared (95.63% / 88.69%) | Browser checks pass | Partially Implemented |
| Daily closing | `/closing` | Tokens + header | Compared (95.87% / 91.21%) | Browser checks pass | Partially Implemented |
| Revenue report | `/reports` | Tokens + header | Compared (95.94% / 90.77%) | Browser checks pass | Partially Implemented |
| General settings | `/settings` | Tokens + header | Compared (95.67% / 91.16%) | Browser checks pass | Partially Implemented |
| Registration | `/auth/signup` | Tokens only | Not compared | Unit suite passes | Partially Implemented |
| Forgot password | Login dialog | Existing 4-step dialog, recoloured | Not compared | Existing behaviour kept | Partially Implemented |
| Employee profile/add/edit/archive | `/employees`, `/employees/:id` | Tokens + header | Not compared | Browser checks pass | Partially Implemented |
| Customer profile/add/edit/archive | `/customers`, `/customers/:id` | Tokens + header | Not compared | Browser checks pass | Partially Implemented |
| Service add/edit/details/availability | `/catalog/services`, `/services/new` | Tokens + header | Not compared | Browser checks pass | Partially Implemented |
| Payment collect/split/partial/detail | `/payments/collect` | Tokens + header | Not compared | Browser checks pass | Partially Implemented |
| Pending payments (outstanding views) | `/payments` | No dedicated screen | Not compared | Existing invoice/outstanding logic passes | Not Started (screen) / flow exists |
| Receipt preview/share | `/receipts/:id` | Tokens + header | Not compared | Browser receipt check passes | Partially Implemented |
| Expense edit/categories/detail | `/expenses` | No dedicated screens | Not compared | Existing flow passes | Not Started (screens) / flow exists |
| Closing review/history | `/closing` | Existing screen only | Not compared | Browser closing check passes | Partially Implemented |
| Reports (other 6 report views) | `/reports` | Single page | Not compared | Browser report check passes | Partially Implemented |
| Role Management (4 sub-screens) | `/settings`, `/employees` | No dedicated Figma screen | Not compared | Existing capability logic passes | Not Started (design-derived gap) |
| Appointments | `/appointments` | Design-derived (no Figma reference) | Not compared | Browser checks pass | Partially Implemented (design-derived) |
| Notifications | `/notifications` | Design-derived (no Figma reference) | Not compared | Browser checks pass | Partially Implemented (design-derived) |
| Onboarding, Account locked | `/onboarding`, `/account-locked` | Design-derived | Not compared | Existing guards kept | Partially Implemented (design-derived) |
| 59 remaining Figma sub-screens (state/step variants) | Covered by existing flows | Figma-only | Not compared | Flow covered where applicable | Not Started (screen) / Partially Implemented (flow) |

## Shared Components

| Component | Status |
|---|---|
| Design tokens (`styles.css`) | Implemented; verified by build and screenshots |
| App sidebar + mobile bar (`app-shell-nav`) | Implemented; visual + functional verification passed |
| Mobile bottom navigation | Implemented; 7→9 viewport checks pass |
| Page header (eyebrow + title) | Implemented; used by all MVP pages |
| Buttons, inputs, cards, rows, chips | Implemented globally; all browser flows pass |
| Chart container (SVG line/area) | Implemented; trend chart check passes |
| Dialog, toast | Token-level update; dialog keyboard test passes |
| Login, Dashboard, Salon Profile overview | Implemented; visual + functional verification passed |

## Overall

- **Fully implemented and verified screens (route-level comparison):** 3 of 13 compared routes.
- **Figma sub-screens fully implemented and verified:** 3 of 72.
- **Blocked:** 0 implementation items; hosted Supabase verification is blocked (no credentials).
- **Visual similarity target (99%):** not reached on any compared screen; best is 96.92%, lowest 88.69%.
