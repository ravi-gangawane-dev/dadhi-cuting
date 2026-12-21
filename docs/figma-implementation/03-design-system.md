# 03 — Design System

**Source:** `Design system.png` and the supplied desktop/mobile screens in the Figma ZIP.
**Implementation:** `src/styles.css` (CSS custom properties + `dc-*` primitives). No SCSS variable files were added because the project uses plain CSS with Tailwind v4.

## 1. Color Tokens

| Token | Value | Use |
|---|---|---|
| `--figma-black` / `--color-text-primary` | `#171717` | Sidebar, headings, primary text |
| `--figma-gold` / `--color-accent` | `#C5A059` | Primary buttons, active nav, accent lines |
| `--figma-gold-ink` | `#7A5A20` | Text links on light surfaces (AA contrast) |
| `--figma-bg` / `--color-background` | `#F6F5F2` | App canvas |
| `--figma-white` / `--color-surface` | `#FFFFFF` | Cards, inputs, bottom bar |
| `--figma-muted` / `--color-text-secondary` | `#66635E` | Eyebrow, helper text |
| `--figma-line` / `--color-border` | `#E7E3DB` | Borders and dividers |
| `--figma-row` / `--color-surface-secondary` | `#F1EFEA` | List rows, chips |
| `--figma-sidebar-active` | `#2B261E` | Active sidebar item background |
| `--color-error` | `#B3261E` | Errors, destructive actions |
| `--color-success` | `#1F6F50` | Success text |
| `--color-warning` | `#8A5A12` | Warnings |

Legacy variables (`--color-primary-emerald`, `--brand-gold`, etc.) are kept and mapped to the new palette so existing component templates keep working without a risky rewrite.

## 2. Typography

| Role | Size | Weight | Notes |
|---|---|---|---|
| Eyebrow | 13 px | 600, uppercase, 0.04em tracking | Module label above title |
| Page title | 28 px mobile / 30 px desktop | 700 | Negative tracking |
| Section heading | 18 px | 700 | `dc-heading` |
| Body / row | 15 px | 400–600 | Rows are 600 |
| Label | 13 px | 600 | Form labels |
| Helper | 13 px | 400 | `dc-muted` |
| Amount | 30 px | 700 | `dc-amount` |
| Font family | Inter, Noto Sans Devanagari, system fallback | — | Marathi support kept |

## 3. Spacing, Radius, Borders, Shadows

- Spacing scale used: 4, 8, 12, 16, 20, 24, 26, 28, 32, 48 px.
- Radius: 6 px (nav item), 8 px (inputs, buttons, rows), 10 px (cards), 14 px (login card, legacy cards), 999 px (pills).
- Border: 1 px solid `#E7E3DB`.
- Shadow: card `0 1px 2px rgba(23,23,23,0.04)`; dialog `0 20px 50px rgba(23,23,23,0.22)`.

## 4. Component Dimensions and States

| Component | Spec |
|---|---|
| Sidebar | Fixed 240 px, `#171717`, 22 px top padding, 12 px side padding; items 40 px tall, 13 px text |
| Mobile top bar | 56 px tall, `#171717`, gold 21 px wordmark, `Menu` button |
| Mobile bottom nav | 58 px tall + safe area, white, text labels `Home · POS · Clients · More` |
| Page header | Eyebrow + title; 16 px side padding mobile, 32 px desktop; 28 px top padding desktop |
| Card | White, 1 px border, 10 px radius, 20 px padding, subtle shadow |
| List card | White card, 26 px padding, 10 px row gap |
| List row | `#F1EFEA` background, 54 px min height, 18 px horizontal padding, 8 px radius, 15 px/600 label and value |
| Primary button | Gold `#C5A059`, `#171717` text, 54 px min height, 8 px radius, 700 weight, padding 12 × 28 |
| Outline button | White, border, dark text |
| Danger button | `#B3261E`, white text |
| Text button | Gold ink `#7A5A20`, 700 |
| Inputs / select / textarea | 48 px min height, 1 px border, 8 px radius, 14 px padding, white background |
| Search | 48 px, same as input |
| Chips | Pill, 40 px min height, active = gold background, dark text |
| Service tile | 2-col mobile, 3-col ≥768, 4-col ≥1024; selected = gold outline + light gold tint |
| Chart | 180 px area, gold line and soft gold fill |
| Dialogs / toast | Existing components, recoloured through tokens; dialog shadow token |

### Interaction states
- Hover: button darkens (`#B8934C`), outline gets canvas background, rows darken (`#EBE8E1`).
- Active/pressed: button `#AB8844`.
- Focus-visible: 2 px gold outline, 2 px offset (sidebar uses inset).
- Disabled: opacity 0.5, not-allowed cursor.
- Reduced motion: all animation and transition disabled via `prefers-reduced-motion`.

## 5. Breakpoints

| Width | Layout |
|---|---|
| < 768 px | Mobile top bar + bottom nav; 16 px content padding |
| 768–1023 px | Mobile navigation kept; 32 px padding; 3-column service grid |
| ≥ 1024 px | Fixed sidebar + no bottom bar; `main` offset 240 px; 32 px padding |
| ≥ 1440 px | Content max-width 1240 px |
