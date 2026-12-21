# UI Implementation Gaps — Charusadh

**Project:** Charusadh (formerly DadhiCuting)  
**Repository:** DadhiCuting  
**Branch:** main  
**Date:** 2026-12-19  
**Status:** Implementation complete for all 8 missing features; visual gaps documented below

---

## 1. Implementation Gaps (Features Implemented but UI Polish Needed)

| ID | Module | Feature | Gap | Severity | Required Action |
|----|--------|---------|-----|----------|-----------------|
| UI-GAP-001 | Service Management | Service image upload (SVC-010) | `image_url` column and `updateServiceImage()` method exist, but no file upload UI in services-list or add-service modals | MEDIUM | Add file input to services-list edit modal; integrate with Supabase storage `salon-private` bucket under `services/` folder |
| UI-GAP-002 | Billing | Receipt preferences applied (SET-008) | `receipt_preferences` column and `updateReceiptPreferences()` exist, but receipt component does not read or apply preferences (logo, phone, payment method, auto-print) | LOW | Update receipt.component.ts to read salon.receiptPreferences and conditionally show/hide fields |
| UI-GAP-003 | Settings | Date format applied (SET-005) | `date_format` column and `updateDateFormat()` exist, but dates throughout app use fixed `en-IN` locale format | LOW | Apply salon.dateFormat to all date displays using Intl.DateTimeFormat with appropriate options |
| UI-GAP-004 | POS | Quantity management | Quantity hardcoded to 1 in createServiceEntry p_items map | MEDIUM | Add per-item quantity input in POS service selection UI |
| UI-GAP-005 | POS | New customer creation | Customer must pre-exist; walk-in only | MEDIUM | Add inline "Create new customer" flow in POS customer modal |
| UI-GAP-006 | Customer Management | Search/filter UI refinement | searchCustomers() exists but no dedicated search/filter controls beyond text input | LOW | Add dedicated filter chips (active/archived, date range) |
| UI-GAP-007 | Employee Management | Search/filter/pagination UI | No dedicated search/filter/pagination controls | LOW | Add search input, filter chips, and pagination controls |
| UI-GAP-008 | Expense Management | Search/filter UI | No dedicated search/filter controls | LOW | Add search input and filter chips |
| UI-GAP-009 | Billing | Invoice search/filter UI | No dedicated invoice search/filter controls | LOW | Add search input and filter chips |
| UI-GAP-010 | Pending Payments | Search/filter UI | No dedicated search/filter controls | LOW | Add search input and filter chips |
| UI-GAP-011 | Reports | Customer report view | No customer-specific report | LOW | Add customer report view to reports component |

---

## 2. Layout Gaps

| ID | Module | Gap | Severity | Required Action |
|----|--------|-----|----------|-----------------|
| UI-GAP-012 | All | Desktop sidebar layout | MEDIUM | Current layout uses centered max-width (1040px). Figma specifies desktop sidebar. Requires layout refactor. |
| UI-GAP-013 | All | Mobile drawer navigation | LOW | Current layout uses bottom navigation. Figma may specify side drawer. Requires design confirmation. |

---

## 3. Brand Alignment Gaps

| ID | Module | Gap | Severity | Required Action |
|----|--------|-----|----------|-----------------|
| UI-GAP-014 | All | Color palette | MEDIUM | Existing: emerald/gold/ivory (#07594d, #c69a43, #faf8f3). ROLE spec: black-and-gold (#101113, #DFBD79). Confirm brand palette with product owner before changing. |
| UI-GAP-015 | All | Typography | LOW | Existing: Inter, Noto Sans Devanagari. ROLE spec: same. No gap if confirmed. |
| UI-GAP-016 | All | Icon library | MEDIUM | Custom app-icon component — icon names and set not documented. Need icon inventory from Figma. |

---

## 4. Accessibility Gaps

| ID | Module | Gap | Severity | Required Action |
|----|--------|-----|----------|-----------------|
| UI-GAP-017 | All | Color contrast verification | LOW | Existing palette may not meet WCAG AA for all combinations. Verify with contrast checker. |
| UI-GAP-018 | All | Screen reader testing | LOW | No screen reader testing performed. | 
| UI-GAP-019 | All | Keyboard navigation audit | LOW | No dedicated keyboard navigation testing. |

---

## 5. Implementation Status Summary

| Category | Count | Percentage |
|----------|-------|------------|
| Features implemented | 8/8 | 100% |
| Features with UI gaps | 3/8 | 37.5% |
| Features fully complete | 5/8 | 62.5% |
| Layout gaps | 2 | — |
| Brand alignment gaps | 3 | — |
| Accessibility gaps | 3 | — |

---

## 6. Recommended Fix Order

| Priority | Gap ID | Module | Effort |
|----------|--------|--------|--------|
| 1 | UI-GAP-001 | Service image upload UI | 1-2 days |
| 2 | UI-GAP-004 | POS quantity management | 1-2 days |
| 3 | UI-GAP-005 | POS new customer creation | 1-2 days |
| 4 | UI-GAP-002 | Receipt preferences applied | 0.5-1 day |
| 5 | UI-GAP-003 | Date format applied | 0.5-1 day |
| 6 | UI-GAP-006 through UI-GAP-010 | Search/filter UIs | 0.5 day each |
| 7 | UI-GAP-011 | Customer report view | 0.5-1 day |
| 8 | UI-GAP-014 | Brand color alignment | 2-3 days |
| 9 | UI-GAP-012 | Desktop sidebar layout | 2-3 days |
