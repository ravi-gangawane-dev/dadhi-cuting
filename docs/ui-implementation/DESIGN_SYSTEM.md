# Design System — Charusadh (formerly DadhiCuting)

**Project:** Charusadh — Beauty, Care and Wellness Management Software  
**Repository:** DadhiCuting  
**Branch:** main  
**Status:** Implementation in progress — based on existing `src/styles.css` design tokens

---

## 1. Brand Identity

| Attribute | Value |
|-----------|-------|
| Brand name | Charusadh (formerly DadhiCuting) |
| Category | Beauty, Care and Wellness Management Software |
| Tagline | The art of care. The power of technology. |
| Design direction | Premium modern Indian luxury, Professional black-and-gold theme, Gender-neutral visual identity, Minimalist enterprise SaaS interface |
| Typography | Inter, Noto Sans Devanagari, system sans-serif |

---

## 2. Color Palette

### 2.1 Fallback Palette (from ROLE specification — used when Figma tokens unavailable)

| Token | Value | Usage |
|-------|-------|-------|
| Primary background | `#101113` | App background |
| Sidebar background | `#151618` | Sidebar |
| Card background | `#1B1C1F` | Cards |
| Primary gold | `#DFBD79` | Accent actions |
| Secondary gold | `#B99A5F` | Secondary accents |
| Primary text | `#F3F0EB` | Main text |
| Secondary text | `#A4A4A9` | Muted text |
| Border | `#343538` | Borders/dividers |
| Success | `#22C55E` | Success states |
| Warning | `#EAB308` | Warning states |
| Error | `#EF4444` | Error states |

### 2.2 Existing Implementation Palette (from `src/styles.css`)

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary-emerald` | `#07594d` | Primary brand |
| `--color-primary-dark-emerald` | `#043b35` | Dark variant |
| `--color-primary-gold` | `#c69a43` | Gold accent |
| `--color-primary-warm-ivory` | `#faf8f3` | Background |
| `--color-primary-sage` | `#e7f2ec` | Surface secondary |
| `--color-primary-charcoal` | `#1b2428` | Text primary |
| `--color-primary-ivory-background` | `#fffbf2` | Light background |
| `--color-primary-soft-beige` | `#f7f1e7` | Soft background |
| `--color-primary-surface` | `#e8f3ed` | Surface |
| `--color-primary-white` | `#ffffff` | White |
| `--color-text-primary` | `#1b2428` | Main text |
| `--color-text-secondary` | `#66717a` | Muted text |
| `--color-border` | `#e9e6df` | Borders |
| `--color-error` | `#b83f38` | Error |
| `--color-success` | `#07594d` | Success |
| `--color-warning` | `#a66a13` | Warning |

### 2.3 Palette Discrepancy Note

The ROLE specification defines a black-and-gold theme (`#101113` background, `#DFBD79` gold). The existing implementation uses an emerald/gold/ivory theme (`#07594d` primary, `#faf8f3` background). Since Figma live access is unavailable, the existing implementation palette is preserved. A future Figma-synchronized pass should align these palettes.

---

## 3. Typography Scale

| Element | Size | Weight | Line Height | Usage |
|---------|------|--------|-------------|-------|
| Page title | 28px | 750 | 1.2 | Main page headings |
| Section heading | 18px | 700 | — | Module section titles |
| Field label | 14px | 650 | — | Form labels |
| Body text | 16px | 400 | — | Default body |
| Muted text | 13px | 400 | 1.6 | Secondary info |
| Currency amount | 32px | 750 | 1.5 | Money values |
| Button text | 13px | 650-700 | — | Button labels |
| Chip text | 13px | 650 | — | Filter chips |

### Language Support
- English (default)
- Marathi (मराठी) — via `TranslationService`
- Font fallback: `Noto Sans Devanagari` for Marathi script

---

## 4. Component Specifications

### 4.1 Layout

| Component | Specification |
|-----------|---------------|
| App shell | Max-width 1040px, centered, min-height 100dvh, background color |
| Main content | Padding bottom: calc(96px + safe-area-inset-bottom) |
| Header | Height 72px, padding 12px 20px, bottom border 1px |
| Content area | Padding 20px, gap 20px, flex column |
| Bottom nav (mobile) | Height 72px, fixed bottom, space-around, safe area padding |

### 4.2 Buttons

| Variant | Background | Border | Text | Min Height | Border Radius |
|---------|------------|--------|------|------------|---------------|
| Primary (`dc-button`) | Primary color | Transparent | White | 50px | 14px |
| Outline (`dc-outline`) | Surface | Border color | Primary | 50px | 14px |
| Danger (`dc-danger`) | Error color | Transparent | White | 50px | 14px |
| Text (`dc-text-button`) | Transparent | — | Primary | — | — |

### 4.3 Form Fields

| Element | Height | Padding | Border | Border Radius | Background |
|---------|--------|---------|--------|---------------|------------|
| Input/Select/Textarea | 44px | 12px | 1px solid border | 12px | Surface |
| Search | 44px | 12px | 1px solid border | 12px | Surface |
| Field label | — | Gap 8px | — | — | — |

### 4.4 Cards

| Component | Padding | Border | Border Radius | Background |
|-----------|---------|--------|---------------|------------|
| Card (`dc-card`) | 16px | 1px solid border | 16px | Surface color |
| Summary card | 20px | — | 16px | Surface secondary |
| Revenue card | 20px | — | 16px | Primary color |

### 4.5 Navigation

| Element | Specification |
|---------|---------------|
| Bottom nav (mobile) | Fixed bottom, width 100%, max-width 1040px, border-top 1px, padding 8px + safe area |
| Bottom nav items | Flex column, gap 5px, font-size 11px, active state = primary color |
| Add circle | Width 54px, height 54px, background primary, border-radius 50%, margin-top -24px |
| Desktop sidebar | Not yet implemented — see gaps §6 |

### 4.6 Data Display

| Component | Specification |
|-----------|---------------|
| Avatar | 42px × 42px, border-radius 50%, background surface secondary, color primary |
| Avatar large | 96px × 96px, font-size 24px |
| Stat card | Background surface secondary, padding 20px, border-radius 16px |
| Revenue card | Background primary color, color white, padding 20px, border-radius 16px |
| Amount text | 32px, 750 weight, line-height 1.5 |
| Status badge | Padding 2px 8px, border-radius 4px, font-size 0.85rem, uppercase |
| Chip | Padding 8px 16px, border-radius 999px, font-size 13px, font-weight 650 |

### 4.7 Charts

| Element | Specification |
|---------|---------------|
| Chart container | Height 180px, gap 6px, align flex-end, padding-top 12px |
| Chart column | Flex 1, min-width 1px, border-radius 5px 5px 0 0 |
| Chart column alternate | Background primary color |
| Progress bar | Height 8px, border-radius 8px, accent-color primary |

---

## 5. Responsive Breakpoints

| Viewport | Size | Category |
|----------|------|----------|
| Small mobile | 320 × 568 | Mobile |
| Mobile | 360 × 800 | Mobile |
| Mobile | 390 × 844 | Mobile |
| Mobile | 430 × 932 | Mobile |
| Tablet | 768 × 1024 | Tablet |
| Tablet | 1024 × 768 | Tablet |
| Desktop | 1440 × 900 | Desktop |

**Media query in use:** `@media (min-width: 768px)` — desktop padding increases to 28px 36px, service grid 4 columns.

---

## 6. Accessibility

| Feature | Specification |
|---------|---------------|
| Focus visible | 3px solid primary color, 3px offset |
| Tap highlight | Transparent |
| Touch target min | 44px height |
| Touch action | manipulation on buttons/links |
| Disabled state | opacity 0.5, cursor not-allowed |
| Reduced motion | All animations disabled |
| Font size | Minimum 16px on inputs |
| Color contrast | Primary on white, secondary on surface |

---

## 7. Component Library (dc-* namespace)

| Component | CSS Class | Location |
|-----------|-----------|----------|
| App shell | `.app-shell` | `src/app/app.html` |
| Header | `.dc-header` | `src/styles.css` |
| Header title | `.dc-header-title` | `src/styles.css` |
| Content | `.dc-content` | `src/styles.css` |
| Stack | `.dc-stack` | `src/styles.css` |
| Card | `.dc-card` | `src/styles.css` |
| Row | `.dc-row` | `src/styles.css` |
| Avatar | `.dc-avatar` | `src/styles.css` |
| Avatar large | `.dc-avatar-large` | `src/styles.css` |
| Muted text | `.dc-muted` | `src/styles.css` |
| Page title | `.dc-page-title` | `src/styles.css` |
| Heading | `.dc-heading` | `src/styles.css` |
| Button | `.dc-button` | `src/styles.css` |
| Outline button | `.dc-outline` | `src/styles.css` |
| Danger button | `.dc-danger` | `src/styles.css` |
| Text button | `.dc-text-button` | `src/styles.css` |
| Field | `.dc-field` | `src/styles.css` |
| Search | `.dc-search` | `src/styles.css` |
| Chips | `.dc-chips` | `src/styles.css` |
| Chip | `.dc-chip` | `src/styles.css` |
| Chip active | `.dc-chip.active` | `src/styles.css` |
| Summary card | `.dc-summary` | `src/styles.css` |
| Revenue card | `.dc-revenue` | `src/styles.css` |
| Amount | `.dc-amount` | `src/styles.css` |
| Grid | `.dc-grid` | `src/styles.css` |
| Status | `.dc-status` | `src/styles.css` |
| Error | `.dc-error` | `src/styles.css` |
| Bottom nav | `.dc-bottom-nav` | `src/styles.css` |
| Add circle | `.dc-add-circle` | `src/styles.css` |
| Brand logo | `.dc-brand-logo` | `src/styles.css` |
| Login container | `.dc-login` | `src/styles.css` |
| Login brand | `.dc-login-brand` | `src/styles.css` |
| Service grid | `.dc-service-grid` | `src/styles.css` |
| Service tile | `.dc-service-tile` | `src/styles.css` |
| Service tile selected | `.dc-service-tile.selected` | `src/styles.css` |
| Chart | `.dc-chart` | `src/styles.css` |
| Chart column | `.dc-chart-column` | `src/styles.css` |

---

## 8. Known Gaps

| Gap | Detail | Blocker |
|-----|--------|---------|
| Figma live access | Cannot inspect Figma components/variants directly | Authentication required |
| Black-and-gold palette | Existing implementation uses emerald/gold/ivory, not black-and-gold | Figma tokens unavailable |
| Desktop sidebar | Not implemented — app uses centered max-width layout | Requires layout refactor |
| Mobile drawer | Bottom nav used instead of drawer | Requires design decision |
| Icon library | Custom `app-icon` component — icon set not documented | Need icon inventory |
| Dark mode | Not implemented — single light theme | Future consideration |
