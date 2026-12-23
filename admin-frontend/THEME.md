# Property Sapphire — Design System

The design identity of the Property Sapphire Admin Panel is **Sapphire & Gold**, matching the brand logo with two supported themes: **Light** and **Dark**.

**Tailwind CSS v4** (via `@tailwindcss/vite`) is the primary styling system for the entire admin panel. This file is the single source of truth for all frontend design decisions. Every future page, component, form, modal, table, chart, and navigation element must follow this specification.

---

## 1. Design Philosophy

- **Premium, minimal, and professional** SaaS admin dashboard.
- **Sapphire & Gold** visual identity aligned with the Property Sapphire logo.
- **Clean layouts** with generous spacing.
- **Strong typography** and clear visual hierarchy.
- **Subtle borders** and restrained shadows.
- **Avoid** excessive gradients, glassmorphism, and decorative effects.
- **Consistent components** across all admin pages.
- **Tailwind-first:** Use Tailwind utility classes for layout, spacing, typography, colors, borders, shadows, responsiveness, and transitions. Avoid inline styles wherever Tailwind utilities achieve the same result.

---

## 2. Typography

| Use | Font | Purpose | Tailwind Utility |
|---|---|---|---|
| Headings | Space Grotesk | Modern technical appearance | `font-heading` |
| Body | Inter | Clean readability | `font-body` |
| Technical Data | JetBrains Mono | Measurements and numerical data | `font-mono` |

### Font Weights

| Weight | Value | Tailwind Utility |
|---|---|---|
| Regular | 400 | `font-normal` |
| Medium | 500 | `font-medium` |
| Semibold | 600 | `font-semibold` |
| Bold | 700 | `font-bold` |

### Usage Rules

- Use `font-heading` (**Space Grotesk**) for page headings, section headings, and important titles.
- Use `font-body` (**Inter**) for paragraphs, labels, navigation, buttons, and forms.
- Use `font-mono` (**JetBrains Mono**) for IDs, numerical statistics, measurements, and technical values.
- Fonts are loaded via Google Fonts in `index.html` and registered in `@theme inline` inside `src/index.css`.

---

## 3. Light Theme — Sapphire & Gold

Active when `data-theme="light"` (default).

| Token | Color | Usage | CSS Variable | Tailwind Utilities |
|---|---|---|---|---|
| Background | `#F4F7FB` | Main application background | `--ps-bg` | `bg-bg` |
| Surface | `#FFFFFF` | Cards, panels, and modals | `--ps-surface` | `bg-surface` |
| Surface Secondary | `#EEF3F9` | Secondary sections | `--ps-surface-secondary` | `bg-surface-secondary` |
| Primary | `#102B50` | Primary buttons and active elements | `--ps-primary` | `bg-primary`, `text-primary`, `border-primary` |
| Primary Hover | `#174A85` | Hover state | `--ps-primary-hover` | `hover:bg-primary-hover` |
| Primary Soft | `#EBF3FC` | Selected backgrounds | `--ps-primary-soft` | `bg-primary-soft` |
| Text Primary | `#0F1E33` | Main text | `--ps-text-primary` | `text-text-primary` |
| Text Secondary | `#52647D` | Secondary text | `--ps-text-secondary` | `text-text-secondary` |
| Border | `#D6E0EE` | Dividers and borders | `--ps-border` | `border-border` |
| Accent | `#C6A15B` | Gold highlights | `--ps-accent` | `text-accent`, `border-accent`, `bg-accent` |
| Success | `#15803D` | Success states | `--ps-success` | `text-success`, `bg-success`, `bg-success-soft` |
| Warning | `#B45309` | Warning states | `--ps-warning` | `text-warning`, `bg-warning`, `bg-warning-soft` |
| Danger | `#B91C1C` | Error states | `--ps-danger` | `text-danger`, `bg-danger`, `bg-danger-soft` |

---

## 4. Dark Theme — Midnight Sapphire & Gold

Active when `data-theme="dark"`.

| Token | Color | Usage | CSS Variable | Tailwind Utilities |
|---|---|---|---|---|
| Background | `#071426` | Main application background | `--ps-bg` | `bg-bg` |
| Surface | `#0D1F38` | Cards, panels, and modals | `--ps-surface` | `bg-surface` |
| Surface Secondary | `#132B4C` | Secondary sections | `--ps-surface-secondary` | `bg-surface-secondary` |
| Primary | `#5DA4F5` | Primary buttons and active elements | `--ps-primary` | `bg-primary`, `text-primary`, `border-primary` |
| Primary Hover | `#78B4F7` | Hover state | `--ps-primary-hover` | `hover:bg-primary-hover` |
| Primary Soft | `#153257` | Selected backgrounds | `--ps-primary-soft` | `bg-primary-soft` |
| Text Primary | `#EEF3FA` | Main text | `--ps-text-primary` | `text-text-primary` |
| Text Secondary | `#9AB0CC` | Secondary text | `--ps-text-secondary` | `text-text-secondary` |
| Border | `#1E3A5F` | Dividers and borders | `--ps-border` | `border-border` |
| Accent | `#D4B06A` | Gold highlights | `--ps-accent` | `text-accent`, `border-accent`, `bg-accent` |
| Success | `#4ADE80` | Success states | `--ps-success` | `text-success`, `bg-success`, `bg-success-soft` |
| Warning | `#FBBF24` | Warning states | `--ps-warning` | `text-warning`, `bg-warning`, `bg-warning-soft` |
| Danger | `#F87171` | Error states | `--ps-danger` | `text-danger`, `bg-danger`, `bg-danger-soft` |

---

## 5. Theme Toggle

- **Location:** Admin top navigation bar (`AdminShell` / `ThemeToggle`).
- **Icons:** Sun icon for Light Mode, Moon icon for Dark Mode.
- **Mechanism:** CSS variables in `src/styles/tokens.css` are mapped into Tailwind v4 `@theme inline` tokens in `src/index.css`, and `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));` enables Tailwind `dark:` variants when needed.
- **Persistence:** Saved in `localStorage` under `property-sapphire-theme`.
- **Default:** Light Mode (`light`) when no saved preference exists.
- **No Flash:** An inline script in `index.html` applies `data-theme` and `color-scheme` to `<html>` before first paint.
- **No Reload:** Toggling updates React state, `data-theme`, and `localStorage` in-place.

---

## 6. Component Styling

### Sidebar
- **Light:** White (`bg-surface`) background with sapphire-ice (`bg-primary-soft text-primary`) active navigation and a sapphire indicator bar (`bg-primary`).
- **Dark:** Midnight sapphire (`bg-surface`) background with deep royal sapphire active surfaces (`bg-primary-soft text-primary`) and a bright sapphire indicator bar (`bg-primary`).
- Responsive: horizontal scrollable bar on mobile, fixed `w-62` sidebar on `md:` and larger.

### Top Navigation
- Consistent with active theme (`bg-surface border-b border-border`).
- Theme toggle is prominently accessible on the right.

### Cards
- Use `.ps-card` or `bg-surface border border-border rounded-md shadow-sm p-5`.

### Buttons
- **Primary:** `.ps-btn .ps-btn-primary` (`bg-primary text-text-on-primary hover:bg-primary-hover`).
- **Secondary:** `.ps-btn .ps-btn-secondary` (`bg-surface text-text-primary border-border hover:bg-surface-secondary`).
- Clear hover, `focus-visible:ring-3 focus-visible:ring-focus-ring`, and `disabled:` states.

### Tables
- Use `.ps-table-wrap` and `.ps-table` for clean headers (`bg-surface-secondary`), subtle dividers (`border-border`), row hover states, and readable status badges (`.ps-badge-success`, `.ps-badge-warning`, `.ps-badge-danger`).

### Forms
- Use `.ps-label` and `.ps-input` (`h-10`, `bg-surface`, `border-border`, `placeholder:text-text-secondary`, `focus:border-primary focus:ring-3 focus:ring-focus-ring`).

---

## 7. Layout, Spacing & Responsiveness

- Use Tailwind's spacing scale (`p-1` = `4px`, `p-2` = `8px`, `p-3` = `12px`, `p-4` = `16px`, `p-5` = `20px`, `p-6` = `24px`, `p-8` = `32px`, `p-10` = `40px`, `p-12` = `48px`).
- Border radius tokens: `rounded-sm` (`6px`), `rounded-md` (`10px`), `rounded-lg` (`14px`).
- Transitions: `transition-colors duration-150` (150ms).
- Responsive breakpoints: Tailwind's `sm:`, `md:`, `lg:`, `xl:` for mobile, tablet, and desktop.

---

## 8. Technical Implementation

- **Tailwind Setup:** `@tailwindcss/vite` plugin in `vite.config.js` with `@import "tailwindcss";` in `src/index.css`.
- **Tokens:** `src/styles/tokens.css` defines Light/Dark CSS variables (`--ps-*`), mapped into Tailwind utilities via `@theme inline` in `src/index.css`.
- **Theme State:** `src/theme/themeContext.js` (`useTheme`) and `src/theme/ThemeProvider.jsx` (`ThemeProvider`) manage global theme state and `localStorage` persistence.
- **Entry Point:** `src/main.jsx` wraps `<App />` in `<ThemeProvider>`.
- **Layout Shell:** `src/components/layout/AdminShell.jsx` and `src/components/ThemeToggle.jsx` are styled with Tailwind utility classes.
- **API Configuration:** `services/api.js` is preserved untouched.

---

## 9. Strict Design Rules

1. Every future page must use Tailwind CSS utilities and follow this theme.
2. Never hardcode unrelated colors or use inline styles when Tailwind utilities apply.
3. Do not introduce Bootstrap, Material UI, or another CSS framework.
4. Both Light and Dark themes must receive equal design attention.
5. Avoid pure white (`#FFFFFF`) text on pure black (`#000000`) backgrounds for large text areas.
6. Maintain accessible contrast ratios across all text, badges, and interactive states.
7. Do not introduce another color palette without updating this design system.
