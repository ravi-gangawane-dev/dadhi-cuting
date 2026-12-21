# DadhiCuting — UI/UX & Responsive Audit

**Audit ID:** DC-AUDIT-20261218-REAUDIT · **Date:** 2026-12-18

## 1. Responsive verification

Automated Playwright sweep of 18 screens at 7 viewports: 320×568, 360×800, 390×844, 430×932, 768×1024, 1024×768, 1440×900.

- No horizontal overflow at any tested viewport.
- No broken images.
- Visible content present on every screen.
- Last interactive control not covered by bottom navigation.
- Marathi layout screenshot verified at 320×568.
- Screenshots: `reports/figma-screenshots/` (01–18 at 390 and 1440, 19 dashboard chart, 20 receipt).

Requested viewports 1366×768 and 1920×1080 were NOT measured in this run (1440×900 and 1024×768 used).

## 2. Interaction & states

- Loading, empty and error states present in key screens.
- Dialogs: keyboard Tab trap and Escape dismissal verified in browser.
- Forms: required fields, numeric min/step, validation messages on auth/salon/settings.
- Language toggle affects UI labels; Marathi rendered without overflow at 320px.

## 3. Usability gaps

- Dashboard has no date filter and shows today's visits labelled "Customers".
- POS has no quantity control and no inline new-customer creation.
- Expense list has no text search.
- Customer profile lacks payment history and outstanding balance.
- Reports screen lacks expense/payment/customer/payment-method sections.
- Language selection is not persisted.
- Receipt share fallback not verified on a real device.

## 4. Accessibility

- Keyboard dialog behavior verified.
- axe-core is NOT installed and no automated WCAG scan was executed — accessibility conformance is NOT verified.
- Touch target / contrast / screen reader compatibility not manually audited in this pass.
