# Property Sapphire — Frontend React Development Plan

**Application:** `frontend/` (Customer-Facing Real Estate Web Application)  
**Shared Ecosystem:** `admin-frontend/` (Admin Panel) + `backend/` (FastAPI + PostgreSQL + Cloudinary)  
**Stack:** React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Lucide React  
**Deployment Target:** Vercel (`frontend/`) + Render (`backend/`)

This document is the single source of truth for the **Property Sapphire** customer-facing frontend architecture, design system, real-estate feature set, API integration, and phased implementation roadmap.

---

## 1. Project Overview

Property Sapphire is a luxury real-estate discovery and advisory platform covering residential flats, villas, commercial spaces, plotted developments, and custom property categories.

### System Responsibilities
- **`frontend/`**: Public property discovery, category browsing, search & filtering, property detail galleries, Home Loan EMI calculator, and customer enquiry submission.
- **`admin-frontend/`**: Internal SaaS dashboard managing categories, properties, Cloudinary images, builders, testimonials, and customer enquiries.
- **`backend/`**: FastAPI REST API backed by PostgreSQL (Alembic-managed schema) and Cloudinary media storage. Both frontends consume the same live database.

### Core Principles
1. **Single Source of Truth:** All property, category, builder, testimonial, and enquiry data comes from the FastAPI backend—never hardcoded fallback datasets.
2. **Design Consistency:** Align the customer-facing UI with the Property Sapphire **Coffee & Ivory / Black & Coffee** luxury design system.
3. **Lightweight & Maintainable:** Reuse existing components, context providers, and `src/services/api.js`. Avoid unnecessary dependencies, duplicate API services, or overengineered animations.

---

## 2. Design System & Theme Guidelines

### Design Philosophy
- Premium, minimal, and modern luxury real-estate aesthetic.
- Clean, spacious layouts with clear visual hierarchy, subtle borders, and restrained shadows.
- Subtle transitions (`150–200ms`) without excessive gradients, glassmorphism, or decorative clutter.
- Full support for both **Light Mode** and **Dark Mode** via CSS variables (`data-theme`) and `localStorage` persistence, with an accessible theme toggle in the top navigation.

### Typography
| Role | Font Family | Usage | Tailwind Utility |
|---|---|---|---|
| Headings | **Space Grotesk** | Page headings, section titles, property titles | `font-heading` |
| Body | **Inter** | Descriptions, navigation, forms, buttons | `font-body` |
| Technical Data | **JetBrains Mono** | Prices, RERA IDs, area measurements, EMI figures | `font-mono` |

Font weights: `400` (Regular), `500` (Medium), `600` (Semibold), `700` (Bold).

### Color Palette — Light Theme (Coffee & Ivory)
| Token | Hex | Usage |
|---|---|---|
| Background | `#F5F1EB` | Main page background |
| Surface | `#FFFFFF` | Cards, panels, modals |
| Surface Secondary | `#FAF8F5` | Alternating sections, input fills |
| Primary | `#76543C` | Primary CTAs, active navigation |
| Primary Hover | `#62432F` | Button hover states |
| Primary Soft | `#EDE3D9` | Selected pills, soft highlights |
| Text Primary | `#30251F` | Headings and primary copy |
| Text Secondary | `#82766D` | Captions, metadata, placeholders |
| Border | `#E8E0D8` | Card borders and dividers |
| Accent | `#A98261` | Subtle highlights and badges |
| Success / Warning / Danger | `#477A5A` / `#B5843D` / `#B6534B` | Status badges and validation feedback |

### Color Palette — Dark Theme (Black & Coffee)
| Token | Hex | Usage |
|---|---|---|
| Background | `#121212` | Main page background |
| Surface | `#1E1B18` | Cards, panels, modals |
| Surface Secondary | `#28231F` | Secondary sections, input fills |
| Primary | `#A98261` | Primary CTAs, active elements |
| Primary Hover | `#BD9979` | Button hover states |
| Primary Soft | `#392D24` | Selected backgrounds |
| Text Primary | `#F2EAE2` | Main text (avoiding harsh pure white) |
| Text Secondary | `#B0A399` | Secondary copy and labels |
| Border | `#39312A` | Dividers and card borders |
| Accent | `#C3A17F` | Highlights |
| Success / Warning / Danger | `#78A887` / `#D0A35D` / `#D47A70` | Status badges and validation feedback |

### Spacing & Radius Scale
- **Spacing:** `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `40px`, `48px`
- **Border Radius:** Small `6px`, Medium `10px`, Large `14px`

---

## 3. Existing Frontend Architecture

```text
frontend/
├── index.html
├── package.json              # React 19, Vite 8, Tailwind CSS v4, react-router-dom v7, lucide-react
├── tailwind.config.js
├── vite.config.js
└── src/
    ├── App.jsx               # BrowserRouter, ScrollToTop, ToastProvider, LeadProvider, ModalProvider, AppRoutes
    ├── index.css             # Tailwind CSS v4 imports & theme tokens
    ├── layout/
    │   └── PublicLayout.jsx  # TopBar, Navbar, MobileDrawer, <Outlet />, Footer, FloatingCallback, Modals
    ├── routes/
    │   └── AppRoutes.jsx     # Lazy-loaded route chunks
    ├── context/
    │   ├── LeadContext.jsx
    │   ├── ModalContext.jsx  # EnquiryModal, VideoModal, MobileDrawer state
    │   └── ToastContext.jsx
    ├── hooks/
    │   ├── useCategoryProperties.js
    │   ├── useEnquiryTimer.js
    │   ├── useKeyboardShortcuts.js
    │   └── useScrollHeader.js
    ├── pages/
    │   ├── HomePage.jsx
    │   ├── FlatsPage.jsx
    │   ├── VillasPage.jsx
    │   ├── CommercialPage.jsx
    │   ├── PlotsPage.jsx
    │   ├── CategoryPage.jsx
    │   ├── PropertyDetailPage.jsx
    │   ├── EmiCalculatorPage.jsx
    │   ├── AboutPage.jsx
    │   ├── ContactPage.jsx
    │   └── NotFoundPage.jsx
    ├── components/
    │   ├── cards/            # PropertyCard, FlatCard, VillaCard, CommercialCard, PlotCard
    │   ├── common/           # PropertyCarousel, PropertyFilters, PropertySearch, StatusBadge, LuxuryDivider, Toast
    │   ├── layout/           # TopBar, Navbar, MobileDrawer, Footer, FloatingCallback
    │   ├── modals/           # EnquiryModal, VideoModal
    │   └── sections/         # BuildersMarquee, HomeLoanEmiCalculator, TestimonialsSection, WhyChooseUs, EnquiryCallout, VideoShowcase
    ├── services/
    │   ├── api.js            # Centralized HTTP client for FastAPI backend
    │   ├── leadService.js
    │   └── propertyMapper.js # Maps backend Project/Category/Builder payloads to UI models
    └── utils/
        ├── emiCalculator.js  # Reducing-balance EMI math, INR formatting, validation
        └── emiPdfExport.js   # Pure-frontend PDF summary export
```

---

## 4. Required Pages & Sections

| Page | Route | Purpose & Key Sections |
|---|---|---|
| **Home Page** | `/` | Hero banner + `PropertySearch`, `BuildersMarquee`, conditional category sections (`Flats`, `Villas`, `Commercial`, `Plots`, plus any custom admin-created categories), `TestimonialsSection`, `WhyChooseUs`, `HomeLoanEmiCalculator`, `EnquiryCallout`. Empty categories are hidden automatically. |
| **Category Pages** | `/flats`, `/villas`, `/commercial`, `/plots`, `/category/:slug` | Category header, `PropertyFilters` (search, location, budget, sort), responsive 3-column property grid, loading/empty/error states. |
| **Property Details** | `/properties/:id`, `/property/:id` | Multi-image gallery + lightbox, overview & architectural description, structured specifications (category, possession, RERA ID, configurations, area), developer profile, amenities grid, sticky right-side enquiry panel (Price Sheet, Site Visit, WhatsApp, Call), embedded `HomeLoanEmiCalculator`, and related properties. |
| **EMI Calculator** | `/emi-calculator` | Dedicated Home Loan EMI Planner with synchronized sliders, donut breakdown, PDF summary download, and enquiry CTA. |
| **About & Contact** | `/about`, `/contact` | Advisory firm overview, office contact details, and direct enquiry submission form. |
| **Not Found** | `*` | Clean fallback navigation back to active property categories. |

---

## 5. Reusable Components

- **Layout & Navigation:** `PublicLayout`, `TopBar`, `Navbar`, `MobileDrawer`, `Footer`, `FloatingCallback`
- **Property Cards & Media:** `PropertyCard`, `FlatCard`, `VillaCard`, `CommercialCard`, `PlotCard`, `PropertyCarousel`, `StatusBadge`
- **Search & Filtering:** `PropertySearch`, `PropertyFilters`, `useCategoryProperties`
- **Modals & Feedback:** `EnquiryModal` (with dynamic Category/Property dropdowns and Indian 10-digit `+91` phone validation), `Toast`
- **Calculators & Sections:** `HomeLoanEmiCalculator`, `BuildersMarquee`, `TestimonialsSection`, `WhyChooseUs`, `EnquiryCallout`, `LuxuryDivider`

---

## 6. Functional Requirements

1. **Property Discovery & Dynamic Categories:**
   - Fetch active categories and projects from the backend.
   - Hide category sections on `HomePage` when they have zero listings.
   - Automatically render dedicated titled sections and `/category/:slug` pages for custom categories created in `admin-frontend/`.
2. **Property Listing Cards:**
   - Display image carousel (arrows, counter, pagination dots), builder name, property name, status badge, location, configurations, built-up/plot area, truncated description, highlights, starting price, `View Details`, and `Get Best Price`.
3. **Property Details Experience:**
   - Support lookup by numeric ID or slug; refresh-safe and back-navigation friendly.
   - Omit empty specification/amenity sections rather than showing placeholder headings.
4. **Enquiry & Advisory Conversion:**
   - `EnquiryModal` and `ContactPage` submit directly to `POST /api/enquiries` with plain-text `property_category` and `property_name`, `preferred_location`, Indian 10-digit phone validation, and optional message.
   - Support direct WhatsApp and phone consultation links using configured advisory contact details.
5. **Home Loan EMI Calculator:**
   - Client-side reducing-balance calculation (`EMI = P × R × (1 + R)^N / ((1 + R)^N − 1)`), zero-interest safety, `en-IN` currency formatting (`₹`), synchronized sliders/inputs, SVG donut chart, downloadable PDF summary, and prefilled `EnquiryModal` CTA.
6. **UI States:**
   - Every API-backed view must implement skeleton loading states, actionable error states with retry, and clean empty states.

---

## 7. Backend API Integration

All requests go through `src/services/api.js` targeting `VITE_API_BASE_URL` (default `https://property-sapphire-backend.onrender.com`).

| Domain | Endpoints Used | Notes |
|---|---|---|
| **Projects** | `GET /api/projects`, `GET /api/projects/{id}`, `GET /api/projects/slug/{slug}` | Supports `skip`, `limit`, `category_id`, `builder_id`, `city`, `location`, `status`, `is_featured`, `search`, `sort_by`. |
| **Project Images** | `GET /api/projects/{id}/images` | Gallery images ordered by `display_order` (managed via Cloudinary in `admin-frontend/`). |
| **Categories** | `GET /api/categories`, `GET /api/categories/{id}` | Powers navigation, search dropdowns, dynamic category sections, and enquiry dropdowns. |
| **Builders** | `GET /api/builders` | Powers `BuildersMarquee` and developer profile credentials. |
| **Testimonials** | `GET /api/testimonials` | Powers `TestimonialsSection`. |
| **Enquiries** | `POST /api/enquiries` | Saves customer enquiries (`customer_name`, `email`, `phone`, `property_category`, `preferred_location`, `property_name`, `message`) to PostgreSQL for `admin-frontend/` review. |

---

## 8. Responsive Design Requirements

- **Desktop (`>= 1024px`):** 3-column property grids, full horizontal navbar, sticky right-side enquiry panel on `PropertyDetailPage`, 2-column EMI calculator layout.
- **Tablet (`768px – 1023px`):** 2-column property grids, collapsible mobile navigation drawer, stacked detail/enquiry panels without cramped widths.
- **Mobile (`< 768px`):** Single-column property cards, full-width image galleries, accessible touch targets (`>= 44px`), slide-out `MobileDrawer`, and zero horizontal page overflow.

---

## 9. Performance & SEO Requirements

- **Code Splitting:** Lazy-load all page routes via `React.lazy` and `Suspense` in `AppRoutes.jsx`.
- **Image & Cloudinary Optimization:**
  - Use secure Cloudinary URLs returned by the backend; never expose Cloudinary secrets or upload directly from `frontend/`.
  - Apply `loading="lazy"` on below-the-fold card and gallery thumbnails.
  - Avoid redundant image fetches or duplicate API calls on re-renders (`AbortController` cleanup in `useEffect`).
- **SEO & Accessibility:** Semantic HTML landmarks (`<header>`, `<main>`, `<section>`, `<footer>`), descriptive `alt` attributes on property images, keyboard-accessible modals/drawers (`Escape` support), and per-page document titles.
- **Vercel Compatibility:** Client-side SPA routing compatible with Vercel static/Vite builds (`npm run build` outputting to `dist/`).

---

## 10. Implementation Phases & Priorities

### Phase 1 — Theme Foundation (High Priority)
- **Scope:** Align `frontend/src/index.css` and Tailwind v4 `@theme` tokens with Coffee & Ivory (Light) and Black & Coffee (Dark), load `Space Grotesk`, `Inter`, and `JetBrains Mono`, and add a global `ThemeProvider` + Light/Dark toggle in `Navbar` / `MobileDrawer`.
- **Affected Files:** `index.html`, `src/index.css`, `src/context/ThemeContext.jsx`, `Navbar.jsx`, `MobileDrawer.jsx`, `PublicLayout.jsx`.
- **Dependencies:** None.

### Phase 2 — Core Layout & Component Theme Alignment (High Priority)
- **Scope:** Apply Coffee & Ivory / Black & Coffee CSS variables across `TopBar`, `Navbar`, `Footer`, `PropertyCard` variants, `PropertyFilters`, `PropertySearch`, `StatusBadge`, `EnquiryModal`, and `HomeLoanEmiCalculator`.
- **Affected Files:** `src/components/layout/*`, `src/components/cards/*`, `src/components/common/*`, `src/components/modals/*`, `src/components/sections/*`.
- **Dependencies:** Phase 1.

### Phase 3 — Pages, Dynamic Categories & Media Polish (Medium Priority)
- **Scope:** Verify consistent Light/Dark styling, empty-section hiding, custom category rendering, and lazy image loading across `HomePage`, category pages, `CategoryPage`, `PropertyDetailPage`, `EmiCalculatorPage`, `AboutPage`, and `ContactPage`.
- **Affected Files:** `src/pages/*`.
- **Dependencies:** Phase 2 and live backend API availability.

### Phase 4 — Performance, Cleanup & Deployment Verification (Medium Priority)
- **Scope:** Audit and remove any unused legacy assets or redundant styles, verify `oxlint` and `vite build`, test against the deployed Render backend, and validate Vercel preview/production builds.
- **Affected Files:** `frontend/` configuration and bundle output (`dist/`).
- **Dependencies:** Phases 1–3.

---

## 11. Testing & Final Verification Checklist

- [ ] **Theme & Typography:** Both Light (Coffee & Ivory) and Dark (Black & Coffee) themes render cleanly across every page and modal with `Space Grotesk`, `Inter`, and `JetBrains Mono`.
- [ ] **API Integration:** Projects, categories (including custom categories), builders, testimonials, and enquiries load from and submit to `backend/` without mock fallbacks.
- [ ] **Property Discovery & Details:** Search, filters, image carousels, lightbox, specifications, and developer details work on refresh and back navigation; empty sections stay hidden.
- [ ] **Enquiries & EMI Calculator:** Indian `+91` validation, prefilled `EnquiryModal` triggers, WhatsApp/Call links, EMI math, donut chart, and PDF summary download work end-to-end.
- [ ] **UI States & Responsiveness:** Loading skeletons, error retry states, empty states, and desktop/tablet/mobile layouts pass with zero horizontal overflow.
- [ ] **Build & Lint:** `npm --prefix frontend run lint` and `npm --prefix frontend run build` complete with zero errors.
