# Property Sapphire

A full-stack real estate discovery, lead-capture, and portfolio management platform. Property Sapphire connects prospective homebuyers and commercial investors with curated real estate developments through a luxury public web application, an administrative operations dashboard, and a FastAPI REST backend backed by Supabase PostgreSQL and Cloudinary.

---

## Table of Contents

- [Project Overview](#project-overview)
- [System Architecture](#system-architecture)
- [1. Public Frontend](#1-public-frontend)
- [2. Admin Frontend](#2-admin-frontend)
- [3. Backend](#3-backend)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [Environment Configuration](#environment-configuration)
- [Installation and Local Development](#installation-and-local-development)
- [Deployment](#deployment)
- [Security and Performance](#security-and-performance)
- [Troubleshooting](#troubleshooting)
- [Future Improvements](#future-improvements)

---

## Project Overview

### What Property Sapphire Does

Property Sapphire provides an end-to-end digital storefront and content management system for real estate projects across categories such as **Flats**, **Villas**, **Commercial**, **Plots**, and dynamically created custom categories:

- **Prospective buyers** browse featured and categorized properties, inspect floor/area specifications and photo galleries, estimate home loan EMIs (with downloadable PDF summaries), explore partner builders and verified client testimonials, and submit property or general callback enquiries.
- **Administrators** manage the entire catalog (categories, builders, projects, dynamic key-value project specifications, main & gallery images, testimonials) and track customer enquiries through their lifecycle (`New` -> `Contacted` -> `In Progress` -> `Closed` / `Spam`).

### Project Objectives

1. **Decoupled Three-Tier Architecture**: Separate the public customer experience (`frontend`), internal operations (`admin-frontend`), and RESTful data/media layer (`backend`).
2. **Dynamic Property Modeling**: Support varying real estate specifications (e.g., RERA ID, Configurations, Super Built-Up Area, Plot Sizes, Statutory Approvals, Amenities) without rigid per-category database schemas via a `project_details` key-value table.
3. **Optimized Media Delivery**: Offload image storage, resizing, and format optimization (`f_auto`, `q_auto:good`, `c_limit`) to Cloudinary with automatic asset cleanup on deletion.
4. **Lead Capture & Pipeline Tracking**: Validate Indian mobile numbers and email addresses on both client and server, store enquiries in PostgreSQL, and provide status workflows in the admin panel.

### Main Features

| Component | Implemented Features |
| :--- | :--- |
| **Public Frontend** | Category & featured property browsing, multi-criteria filtering & search, slug/ID property detail pages with image lightbox, Home Loan EMI calculator with pure-frontend PDF export, builder marquee, client testimonials carousel, enquiry modal & contact form with duplicate-submission guard. |
| **Admin Frontend** | Real-time dashboard metrics, full CRUD for Categories, Builders, Projects, and Testimonials, drag-and-drop / multi-file Cloudinary image manager (main image selection, gallery ordering, deletion), enquiry inbox with search/filters/detail drawer/inline status updates, light/dark theme toggle. |
| **Backend** | FastAPI REST API, SQLAlchemy 2.0 ORM with eager loading, Alembic schema migrations on Supabase PostgreSQL, Cloudinary upload/transformation/deletion service with magic-byte validation, HTTP `Cache-Control` middleware, CORS configuration, and `/health` + `/db-check` endpoints. |

### Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Public Frontend** | React `19.3`, Vite `8.3`, React Router DOM `7.18`, Tailwind CSS `4.3`, Lucide React `1.78`, Oxlint |
| **Admin Frontend** | React `19.3`, Vite `8.4`, Tailwind CSS `4.3`, Lucide React `1.87`, Oxlint |
| **Backend** | Python `3.12`, FastAPI, Uvicorn, SQLAlchemy `2.x`, Pydantic `2.x`, Alembic, `psycopg` / `psycopg2-binary`, `python-dotenv`, `python-multipart` |
| **Database** | PostgreSQL (hosted on Supabase) |
| **Media Storage & CDN** | Cloudinary (`cloudinary==1.47.0`) |
| **Backend Hosting** | Render (configured via `render.yaml`) |

---

## System Architecture

Property Sapphire is organized into three independent applications in a monorepo:

1. **`frontend/` (Public Frontend)**: A React SPA served to end users. It fetches active categories, projects, builders, and testimonials from the FastAPI backend over HTTPS and submits customer enquiries to `POST /api/enquiries`.
2. **`admin-frontend/` (Admin Frontend)**: A separate React SPA for internal staff. It communicates with the same FastAPI backend to perform CRUD operations, upload/reorder/delete project images, and manage enquiry statuses.
3. **`backend/` (FastAPI REST API)**: The central API layer. It validates requests with Pydantic, executes business logic in service modules, persists relational data in **Supabase PostgreSQL** via SQLAlchemy, and manages image uploads/deletions in **Cloudinary**.

```mermaid
flowchart TB
    subgraph Clients["Client Applications (React + Vite)"]
        PF["Public Frontend<br/>(frontend/)"]
        AF["Admin Frontend<br/>(admin-frontend/)"]
    end

    subgraph API["Backend Service (Render / Uvicorn)"]
        FA["FastAPI Application<br/>(backend/app/main.py)"]
        CORS["CORS & Cache-Control<br/>Middleware"]
        R["API Routers<br/>(/api/*)"]
        S["Service Layer<br/>(Business Logic & Validation)"]
        ORM["SQLAlchemy 2.0 ORM<br/>& Connection Pool"]
    end

    subgraph External["Managed Cloud Services"]
        DB[("Supabase PostgreSQL<br/>(Relational Data)")]
        CLD[("Cloudinary<br/>(Image Storage & CDN)")]
    end

    PF -->|"HTTPS JSON (GET listings, POST enquiries)"| CORS
    AF -->|"HTTPS JSON & Multipart FormData"| CORS
    CORS --> FA --> R --> S
    S --> ORM -->|"SQL over TLS (psycopg)"| DB
    S -->|"Upload / Destroy API"| CLD
    CLD -.->|"Optimized CDN URLs (f_auto, q_auto:good)"| PF
    CLD -.->|"Optimized CDN URLs"| AF
```

### Application Data Flow

1. **Property Browsing Flow**:
   - The Public Frontend requests `/api/projects`, `/api/categories`, `/api/builders`, and `/api/testimonials`.
   - FastAPI executes SQLAlchemy queries with `joinedload`/`selectinload` and returns JSON with `Cache-Control: public, max-age=60, stale-while-revalidate=30`.
   - `frontend/src/services/propertyMapper.js` transforms backend `ProjectListItem` / `ProjectOut` payloads (formatting INR prices in Lakhs/Crores and mapping dynamic `details` rows) into UI-ready objects.
2. **Enquiry Submission Flow**:
   - A visitor submits `EnquiryModal` or `ContactPage`.
   - `LeadContext` checks for duplicate submissions in the current session (`leadService.js`), sends `POST /api/enquiries`, and generates a local tracking reference (`PS-LEAD-YYYY-<id>`).
   - FastAPI validates the email and 10-digit Indian mobile number, persists the record in `enquiries` with status `"New"`, and returns `201 Created`.
3. **Admin Media & Project Management Flow**:
   - An admin creates or edits a project in `PropertiesPage` (`POST /api/projects` or `PUT /api/projects/{id}`).
   - Images are uploaded via `POST /api/uploads/image` (main image) or `POST /api/projects/{id}/images` (up to 10 gallery images).
   - The backend validates file extensions, MIME types, 5 MB size limits, and binary magic bytes before uploading to Cloudinary and storing both `secure_url` and `public_id` in PostgreSQL.

---

## 1. Public Frontend

### Purpose and Functionality

Located in `frontend/`, the Public Frontend is the customer-facing real estate portal for Property Sapphire. It showcases luxury residential and commercial developments, supports category-specific browsing and search, provides an interactive Home Loan EMI Calculator with PDF summary generation, and captures qualified buyer enquiries.

### Technology Stack

- **Framework**: React `19.3.1` with Vite `8.3.6`
- **Routing**: `react-router-dom` `7.18.6` (`BrowserRouter` + `React.lazy` route code-splitting)
- **Styling**: Tailwind CSS `4.3.5` (`@tailwindcss/vite` + `@tailwindcss/postcss`)
- **Icons**: `lucide-react` `1.78.0`
- **Linting**: `oxlint` `1.90.0`

### Project Folder Structure

```text
frontend/
├── public/
│   ├── assets/                 # Static brand logos, favicon, hero image
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/                 # Bundled image & SVG assets
│   ├── components/
│   │   ├── cards/              # CommercialCard, FlatCard, PlotCard, VillaCard, PropertyCard
│   │   ├── common/             # Button, LuxuryDivider, PropertyCarousel, PropertyFilters,
│   │   │                       # PropertySearch, ScrollToTop, StatusBadge, Toast
│   │   ├── layout/             # TopBar, Navbar, MobileDrawer, Footer, FloatingCallback
│   │   ├── modals/             # EnquiryModal, VideoModal
│   │   └── sections/           # BuildersMarquee, EnquiryCallout, HomeLoanEmiCalculator,
│   │                           # TestimonialsSection, VideoShowcase, WhyChooseUs
│   ├── context/                # LeadContext, ModalContext, ToastContext
│   ├── hooks/                  # useCategoryProperties, useEnquiryTimer,
│   │                           # useKeyboardShortcuts, useScrollHeader
│   ├── layout/                 # PublicLayout
│   ├── pages/                  # HomePage, FlatsPage, VillasPage, CommercialPage, PlotsPage,
│   │                           # CategoryPage, PropertyDetailPage, EmiCalculatorPage,
│   │                           # AboutPage, ContactPage, NotFoundPage
│   ├── routes/                 # AppRoutes (lazy-loaded route definitions)
│   ├── services/               # api.js, leadService.js, propertyData.js, propertyMapper.js
│   ├── utils/                  # emiCalculator.js, emiPdfExport.js
│   ├── App.jsx
│   ├── index.css               # Tailwind v4 @theme tokens & custom animations
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js              # Dev server proxy for /api
```

### Main Pages and Components

| Route | Page Component | Description |
| :--- | :--- | :--- |
| `/` | `HomePage` | Hero search, featured properties grouped by Flats, Villas, Commercial, Plots, and custom categories, `BuildersMarquee`, `VideoShowcase`, `TestimonialsSection`, `WhyChooseUs`, `HomeLoanEmiCalculator`, and `EnquiryCallout`. |
| `/flats` | `FlatsPage` | Filtered residential apartments & flats listing. |
| `/villas` | `VillasPage` | Filtered luxury villas & row houses listing. |
| `/commercial` | `CommercialPage` | Filtered commercial & office spaces listing. |
| `/plots` | `PlotsPage` | Filtered residential & investment plots listing. |
| `/category/:slug` | `CategoryPage` | Dynamic category page resolved by category slug from the backend. |
| `/properties/:id` & `/property/:id` | `PropertyDetailPage` | Supports both numeric project IDs and URL slugs; displays gallery + fullscreen lightbox, specifications, RERA ID, possession, amenities, custom details, EMI calculator, and related properties. |
| `/emi-calculator` | `EmiCalculatorPage` | Standalone Home Loan EMI calculator with pure-frontend A4 PDF export (`emiPdfExport.js`). |
| `/about` | `AboutPage` | Brand overview and value proposition. |
| `/contact` | `ContactPage` | Direct enquiry form and contact details. |
| `*` | `NotFoundPage` | Fallback 404 page. |

### API Integration

`frontend/src/services/api.js` reads `import.meta.env.VITE_API_BASE_URL` (defaulting to `https://property-sapphire-backend.onrender.com/`). In development mode (`import.meta.env.DEV`), if a direct `fetch` fails at the network layer, it automatically retries against the same-origin `/api` path handled by Vite's dev proxy in `frontend/vite.config.js`.

### Property Listing and Details

- `fetchProjects` retrieves paginated projects from `GET /api/projects` with optional `category_id`, `builder_id`, `location`, `city`, `status`, `is_featured`, `search`, and `sort_by`.
- `propertyMapper.js` (`mapProjectToFrontend`) normalizes backend payloads:
  - Formats numeric INR prices into `₹X.XX Cr` / `₹X.XX L` (or `Price on Request` when unset). Descriptive `price_label` values are preserved; numeric-only labels are interpreted as crores.
  - Deduplicates `main_image` and `images[]` into a unified `images` array.
  - Extracts known keys (`amenities`, `configurations`, `area`, `plot area`, `built-up area`, `parking`, `approvals`, etc.) from `details[]` and surfaces remaining rows as `customDetails`.

### Enquiry Submission Workflow

1. Triggered globally via `ModalContext` (`EnquiryModal`) or on `ContactPage`.
2. `EnquiryModal` pre-populates active categories (`GET /api/categories?status=true`) and projects (`GET /api/projects?limit=100`).
3. Client-side validation enforces:
   - Full name (minimum 3 characters)
   - Valid email format
   - 10-digit Indian mobile number (`^[6789]\d{9}$`, optional `+91`/`91` prefix)
   - Required property category, preferred location, and property name
4. `LeadContext.checkDuplicate` prevents accidental duplicate submissions for the same contact and property within the session.
5. `LeadContext.addLead` sends `POST /api/enquiries` and returns a tracking reference (`PS-LEAD-<YEAR>-<backendId>`).

### Responsive Design and Theme Configuration

- Configured in `frontend/src/index.css` (`@theme`) and `frontend/tailwind.config.js`:
  - **Brand Palette**: Sapphire (`#0A1D36`, `#102B50`, `#174A85`, `#1A5FC2`, `#2B72CA`, `#EBF3FC`) and Gold (`#C6A15B`, `#E5C378`, `#FDF8ED`, `#9D7B38`).
  - **Typography**: `Marcellus`, `Playfair Display`, `Outfit`, and `Plus Jakarta Sans`.
  - **Interactive UX**: Custom pulsing gold CTA animations (`enquiry-pulse-btn`), mobile slide-out `MobileDrawer`, and `FloatingCallback` widget.

---

## 2. Admin Frontend

### Purpose and Functionality

Located in `admin-frontend/`, the Admin Frontend is a single-page operations dashboard for managing Property Sapphire's inventory, partner builders, customer testimonials, Cloudinary media assets, and incoming buyer enquiries.

### Admin Dashboard Structure

- Uses **hash-based routing** (`window.location.hash`) managed in `admin-frontend/src/App.jsx` with `AdminShell` (collapsible desktop sidebar + responsive mobile drawer + top header with theme toggle):
  - `#/dashboard` (`DashboardPage`): Live counts for Total Properties, Active Properties, Categories, and Enquiries, plus Recent Properties and Recent Enquiries tables with quick navigation.
  - `#/categories` (`CategoriesPage`): Category CRUD and active/inactive status toggling.
  - `#/builders` (`BuildersPage`): Developer/builder profiles CRUD.
  - `#/properties` (`PropertiesPage`): Full property/project catalog and media management.
  - `#/enquiries` (`EnquiriesPage`): Lead inbox and status pipeline.
  - `#/testimonials` (`TestimonialsPage`): Client testimonials CRUD.
  - `#/settings`: Placeholder view (`SectionPlaceholder`) reserved for future system settings.

### Property/Project Management

`PropertiesPage.jsx` provides summary stat cards (total, active, inactive, featured), search, location filter, category filter, status filter (`Available`, `Reserved`, `Upcoming`, `Under Construction`, `Completed`, `Sold`), featured filter, sorting, and pagination (`PAGE_SIZE = 10`).

- **Create & Edit (`PropertyFormModal.jsx`)**: Manages category, optional builder, name, short/full description, location, city, numeric price, custom `price_label`, `rera_id`, `possession`, `status`, `is_featured`, and dynamic `project_details` key-value pairs.
- **Inspect & Delete**: `PropertyDetailModal.jsx` previews full specifications and gallery; `DeletePropertyModal.jsx` triggers `DELETE /api/projects/{id}` (which also cleans up associated Cloudinary assets).

### Category Management

`CategoriesPage.jsx` supports creating and editing categories (`CategoryFormModal.jsx`), toggling active/inactive status inline, filtering by status, searching, and deleting categories (`DeleteCategoryModal.jsx`). The backend blocks deletion (`409 Conflict`) if any projects reference the category.

### Image Upload and Management

`PropertyImagesManager.jsx` handles both **create mode** (staging files locally and uploading immediately after project creation) and **edit mode** (direct API calls):

- **Client-side validation**: Allows `JPG`, `JPEG`, `PNG`, `WEBP` up to **5 MB** per file and up to **10 files** per gallery batch.
- **Main image**: Upload via `POST /api/uploads/image` or promote an existing gallery image via `PUT /api/projects/{id}/main-image`.
- **Gallery images**: Batch upload via `POST /api/projects/{id}/images`, reorder (`display_order`) via `PUT /api/projects/{id}/images/{image_id}/order`, and delete from both PostgreSQL and Cloudinary via `DELETE /api/projects/{id}/images/{image_id}`.

### Enquiry Management

`EnquiriesPage.jsx` displays 5 summary cards (Total, New, In Progress, Contacted, Closed), search by customer/contact/property/location, filters by status and property name, inline status updates (`PATCH /api/enquiries/{id}/status`) across `New`, `Contacted`, `In Progress`, `Closed`, and `Spam`, a slide-over `EnquiryDetailDrawer.jsx`, and `DeleteEnquiryModal.jsx`.

### API Integration

`admin-frontend/services/api.js` reads `import.meta.env.VITE_API_BASE_URL` and falls back to `http://127.0.0.1:8000`. It supports JSON payloads and `FormData` uploads, and normalizes FastAPI validation errors (`detail` arrays or strings) into JavaScript `Error` objects.

### Project Folder Structure

```text
admin-frontend/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── services/
│   └── api.js                  # Backend REST client for admin operations
├── src/
│   ├── components/
│   │   ├── builders/           # BuilderFormModal, DeleteBuilderModal
│   │   ├── categories/         # CategoryFormModal, DeleteCategoryModal
│   │   ├── dashboard/          # StatCard, StatusBadge, RecentPropertiesTable, RecentEnquiriesTable
│   │   ├── enquiries/          # EnquiryDetailDrawer, DeleteEnquiryModal, PublicEnquiryForm
│   │   ├── layout/             # AdminShell
│   │   ├── properties/         # PropertyFormModal, PropertyDetailModal,
│   │   │                       # PropertyImagesManager, DeletePropertyModal
│   │   ├── testimonials/       # TestimonialFormModal, DeleteTestimonialModal
│   │   ├── ui/                 # ToastProvider, toastContext
│   │   └── ThemeToggle.jsx
│   ├── pages/                  # DashboardPage, CategoriesPage, BuildersPage,
│   │                           # PropertiesPage, EnquiriesPage, TestimonialsPage
│   ├── styles/
│   │   └── tokens.css          # Design system CSS variables (light & dark themes)
│   ├── theme/                  # ThemeProvider, themeContext
│   ├── utils/                  # enquiryConstants.js, propertyConstants.js, formatters.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── THEME.md
└── vite.config.js
```

### Admin Configuration

- **Theme System**: `ThemeProvider.jsx` persists light/dark preference in `localStorage` and sets `data-theme` on `<html>`, backed by CSS custom properties in `src/styles/tokens.css` (documented in `admin-frontend/THEME.md`).
- **Build & Lint**: `vite.config.js` uses `@vitejs/plugin-react` and `@tailwindcss/vite`; `npm run lint` runs `oxlint`.

---

## 3. Backend

### FastAPI Architecture

Located in `backend/`, the API follows a layered **Router -> Service -> Model/Schema** architecture:

- **Routers (`app/routers/`)**: Define HTTP routes, query/path parameters, `Depends(get_db)` session injection, and Pydantic `response_model` serialization.
- **Services (`app/services/`)**: Implement business logic, slug generation, uniqueness checks, eager-loaded queries, transaction commit/rollback, and Cloudinary operations.
- **Models (`app/models/`)**: SQLAlchemy 2.0 `DeclarativeBase` models mapped to PostgreSQL tables.
- **Schemas (`app/schemas/`)**: Pydantic v2 request validation and response serialization models.

### Project Folder Structure

```text
backend/
├── alembic/
│   ├── versions/               # 7 sequential database migrations
│   ├── env.py                  # Loads DATABASE_URL & app.models metadata
│   └── script.py.mako
├── app/
│   ├── core/
│   │   ├── cloudinary.py       # Parses CLOUDINARY_URL and configures Cloudinary SDK
│   │   └── database.py         # SQLAlchemy engine, pool tuning, SessionLocal, Base, get_db
│   ├── models/                 # builder.py, category.py, enquiry.py, project.py,
│   │                           # project_detail.py, project_image.py, testimonial.py
│   ├── routers/                # builder.py, category.py, dashboard.py, enquiry.py,
│   │                           # project.py, project_image.py, testimonial.py, upload.py
│   ├── schemas/                # builder.py, category.py, enquiry.py, project.py, testimonial.py
│   ├── services/               # builder_service.py, category_service.py, cloudinary_service.py,
│   │                           # enquiry_service.py, project_image_service.py,
│   │                           # project_service.py, testimonial_service.py
│   └── main.py                 # FastAPI app, CORS, Cache-Control middleware, health endpoints
├── .env.example
├── alembic.ini
└── requirements.txt
```

### API Endpoints Grouped by Functionality

- **System & Health**: `GET /`, `GET /health`, `GET /db-check`
- **Categories (`/api/categories`)**: Create, list (paginated + status filter), get by ID, update, delete
- **Builders (`/api/builders`)**: Create, list (paginated + status/search filter), get by ID, update, delete
- **Projects (`/api/projects`)**: Create (with nested `project_details`), list (filter by category, builder, location, city, price range, status, featured, search, sort), get by slug, get by ID, update, delete (with Cloudinary cleanup)
- **Project Images (`/api/projects/{project_id}/images` & `/main-image`)**: Upload gallery batch (up to 10), list ordered gallery, delete gallery image, update `display_order`, set `main_image`
- **Uploads (`/api/uploads`)**: Upload single image, upload up to 10 images, delete image by `public_id`
- **Enquiries (`/api/enquiries`)**: Submit enquiry, list (paginated + status/property/category/search filters), get by ID, update status (`PATCH`), delete
- **Testimonials (`/api/testimonials`)**: Create, list, get by ID, update, delete
- **Dashboard (`/api/dashboard/stats`)**: Real-time aggregate counts across projects, categories, enquiries, builders, and testimonials

### SQLAlchemy Integration

`app/core/database.py` creates the SQLAlchemy engine with `pool_pre_ping=True` and environment-configurable pool settings (`DB_POOL_SIZE=3`, `DB_MAX_OVERFLOW=2`, `DB_POOL_TIMEOUT=30`, `DB_POOL_RECYCLE=1800`). `get_db()` yields a `SessionLocal` instance per request and ensures `db.close()` in `finally`. Project queries use `joinedload` (for `category` and `builder`) and `selectinload` (for `images` and `details`) to avoid N+1 query overhead.

### Alembic Migrations

Alembic is configured in `backend/alembic.ini` and `backend/alembic/env.py`, which reads `DATABASE_URL` from `.env` / environment variables and imports `app.models` so `Base.metadata` includes all 7 tables. The migration history in `backend/alembic/versions/` progresses linearly through 7 revisions up to `a1b2c3d4e5f6` (adding `builders`, `testimonials`, and extended `projects` fields).

### Supabase PostgreSQL Integration

- Uses `postgresql+psycopg://...` (with `psycopg[binary]` and `psycopg2-binary` in `requirements.txt`).
- Production connections should use Supabase's Transaction/Session pooler URL with `?sslmode=require`.

### Cloudinary Integration

- `app/core/cloudinary.py` parses `CLOUDINARY_URL` (`cloudinary://API_KEY:API_SECRET@CLOUD_NAME`) and enables `secure=True`.
- `app/services/cloudinary_service.py`:
  - Validates file extension (`.jpg`, `.jpeg`, `.png`, `.webp`), MIME type, non-empty payload, `MAX_IMAGE_SIZE_BYTES` (5 MB), and binary magic bytes (JPEG, PNG, WEBP).
  - Applies dimension presets (`main`: 1600x1200, `gallery`: 1200x900, `thumbnail`: 400x300) with `crop="limit"` and `quality="auto:good"` on upload, and generates delivery URLs with `fetch_format="auto"`, `quality="auto:good"`, and `crop="limit"`.
  - Runs synchronous Cloudinary SDK calls in worker threads via `asyncio.to_thread` so the FastAPI event loop is not blocked.
  - Deletes assets with `invalidate=True` to purge CDN caches.

### Error Handling and Validation

- **Pydantic v2**: Strips whitespace, enforces non-empty names/quotes, validates project statuses (`Available`, `Sold`, `Reserved`, `Upcoming`, `Under Construction`, `Completed`), enquiry statuses (`New`, `Contacted`, `In Progress`, `Closed`, `Spam`), email regex, and 10-digit Indian mobile numbers (`^[6-9]\d{9}$`, stripping leading `91` or `0`).
- **HTTP Exceptions**: Returns `400 Bad Request` for invalid files/slugs, `404 Not Found` for missing records, `409 Conflict` for duplicate names/slugs or deleting a category with existing projects, `413 Content Too Large` for images > 5 MB, `422 Unprocessable Entity` for Pydantic schema errors, and `500 Internal Server Error` with automatic `db.rollback()` on unexpected SQLAlchemy/Cloudinary failures.

### CORS Configuration

`app/main.py` parses `ALLOWED_ORIGINS` (comma-separated) with local defaults (`http://localhost:5173`, `http://localhost:5174`, `http://127.0.0.1:5173`, `http://127.0.0.1:5174`, `http://localhost:3000`). `allow_credentials` is automatically disabled if `*` is present; allowed methods are `GET, POST, PUT, PATCH, DELETE, OPTIONS`.

---

## Database Design

The database consists of **7 tables** managed by SQLAlchemy and Alembic.

### Entity Relationship Diagram

```mermaid
erDiagram
    categories ||--o{ projects : "categorizes"
    builders ||--o{ projects : "develops (nullable)"
    projects ||--o{ project_images : "has gallery"
    projects ||--o{ project_details : "has specs"

    categories {
        int id PK
        varchar(100) name UK
        varchar(120) slug UK
        boolean status
    }

    builders {
        int id PK
        varchar(150) name UK
        varchar(100) short_name
        varchar(20) established
        varchar(120) headquarters
        varchar(150) badge
        varchar(255) tagline
        varchar(30) color
        varchar(30) accent
        text notable_projects
        boolean status
        timestamptz created_at
        timestamptz updated_at
    }

    projects {
        int id PK
        int category_id FK
        int builder_id FK "NULLable, SET NULL"
        varchar(255) name
        varchar(255) slug UK
        varchar(500) main_image
        varchar(255) main_image_public_id
        text short_description
        text description
        varchar(255) location
        varchar(100) city
        numeric(15_2) price
        varchar(100) price_label
        varchar(100) rera_id
        varchar(100) possession
        varchar(30) status
        boolean is_featured
        timestamptz created_at
        timestamptz updated_at
    }

    project_images {
        int id PK
        int project_id FK "CASCADE"
        varchar(500) image
        varchar(255) public_id UK
        int display_order
        timestamptz created_at
    }

    project_details {
        int id PK
        int project_id FK "CASCADE"
        varchar(150) detail_name
        text detail_value
    }

    enquiries {
        int id PK
        varchar(150) customer_name
        varchar(255) email
        varchar(30) phone
        varchar(100) property_category
        varchar(255) preferred_location
        varchar(255) property_name
        text message
        varchar(30) status
        timestamptz created_at
        timestamptz updated_at
    }

    testimonials {
        int id PK
        varchar(150) name
        varchar(200) role
        varchar(120) location
        varchar(100) property_category
        varchar(200) project_name
        int rating
        varchar(10) avatar
        varchar(500) image
        text quote
        boolean verified
        varchar(60) display_date
        boolean status
        timestamptz created_at
        timestamptz updated_at
    }
```

### Table & Constraint Summary

1. **`categories`**: Stores property categories (`name` unique, `slug` unique, `status` boolean default `True`).
2. **`builders`**: Stores real estate developer profiles (`name` unique & indexed, `status` indexed, optional branding fields `color`, `accent`, `badge`, `tagline`, `notable_projects`).
3. **`projects`**: Core property/project listings.
   - `category_id` -> `categories.id` (`NOT NULL`, restricts category deletion if projects exist).
   - `builder_id` -> `builders.id` (`NULLABLE`, `ON DELETE SET NULL`, indexed).
   - `slug` (`UNIQUE`), `city` (indexed), `price` (`Numeric(15, 2)`), `status` (default `"Available"`), `is_featured` (default `False`).
4. **`project_images`**: Gallery images for a project.
   - `project_id` -> `projects.id` (`ON DELETE CASCADE`).
   - `public_id` (`UNIQUE`, nullable), `display_order` (integer, default `0`).
5. **`project_details`**: Flexible key-value specifications (`detail_name`, `detail_value`) for a project.
   - `project_id` -> `projects.id` (`ON DELETE CASCADE`).
6. **`enquiries`**: Customer leads. Intentionally stores `property_category`, `preferred_location`, and `property_name` as plain strings (rather than foreign keys) so general enquiries and historical leads remain intact even if a project is renamed or deleted. Indexed on `email`, `phone`, `property_category`, `property_name`, and `status` (default `"New"`).
7. **`testimonials`**: Customer reviews with `rating` (1–5, default `5`), `verified` (default `True`), `status` (indexed, default `True`), and optional `avatar`/`image`.

---

## API Documentation

Interactive documentation is automatically generated by FastAPI:

- **Swagger UI**: `http://127.0.0.1:8000/docs`
- **ReDoc**: `http://127.0.0.1:8000/redoc`
- **OpenAPI Schema JSON**: `http://127.0.0.1:8000/openapi.json`

### System & Health Endpoints

| Method | Endpoint | Purpose | Response Example |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Root status check | `{"message": "Real Estate API is running"}` |
| `GET` | `/health` | Lightweight Render health check (no DB query) | `{"status": "ok"}` |
| `GET` | `/db-check` | Verifies PostgreSQL connectivity (`SELECT 1`) | `{"database": "Connected successfully"}` |

### Categories (`/api/categories`)

| Method | Endpoint | Purpose | Query / Path Params |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/categories` | Create a category | Body: `{"name": "Luxury Villas", "status": true}` |
| `GET` | `/api/categories` | List categories | `skip` (0), `limit` (20, max 100), `status` (`bool`) |
| `GET` | `/api/categories/{category_id}` | Get category by ID | Path: `category_id` (`int`) |
| `PUT` | `/api/categories/{category_id}` | Update category | Path: `category_id`; Body: `{"name"?, "status"?}` |
| `DELETE` | `/api/categories/{category_id}` | Delete category (fails if projects exist) | Path: `category_id` |

### Builders (`/api/builders`)

| Method | Endpoint | Purpose | Query / Path Params |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/builders` | Create a builder | Body: `BuilderCreate` (`name` required) |
| `GET` | `/api/builders` | List builders | `skip` (0), `limit` (50, max 100), `status` (`bool`), `search` |
| `GET` | `/api/builders/{builder_id}` | Get builder by ID | Path: `builder_id` (`int`) |
| `PUT` | `/api/builders/{builder_id}` | Update builder | Path: `builder_id`; Body: `BuilderUpdate` |
| `DELETE` | `/api/builders/{builder_id}` | Delete builder | Path: `builder_id` |

### Projects (`/api/projects`)

| Method | Endpoint | Purpose | Query / Path Params |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/projects` | Create project with `project_details` | Body: `ProjectCreate` |
| `GET` | `/api/projects` | List projects with filters & sorting | `skip`, `limit` (max 100), `category_id`, `builder_id`, `location`, `city`, `min_price`, `max_price`, `status`, `is_featured`, `search`, `sort_by` (`newest` \| `price_asc` \| `price_desc` \| `name_asc`) |
| `GET` | `/api/projects/slug/{slug}` | Get project by URL slug | Path: `slug` (`str`) |
| `GET` | `/api/projects/{project_id}` | Get project by ID | Path: `project_id` (`int`) |
| `PUT` | `/api/projects/{project_id}` | Update project & details | Path: `project_id`; Body: `ProjectUpdate` |
| `DELETE` | `/api/projects/{project_id}` | Delete project & Cloudinary assets | Path: `project_id` |

**Example: Create Project (`POST /api/projects`)**

```json
{
  "category_id": 1,
  "builder_id": 2,
  "name": "Sapphire Heights",
  "short_description": "3 & 4 BHK sky residences in Whitefield.",
  "location": "Whitefield",
  "city": "Bengaluru",
  "price": 18500000,
  "price_label": "₹1.85 Cr Onwards",
  "rera_id": "PRM/KA/RERA/1251/446/PR/210219/003940",
  "possession": "Dec 2027",
  "status": "Available",
  "is_featured": true,
  "project_details": [
    { "detail_name": "Configurations", "detail_value": "3 BHK, 4 BHK" },
    { "detail_name": "Super Built-Up Area", "detail_value": "2150 - 3100 sq.ft." }
  ]
}
```

### Project Images (`/api/projects/{project_id}/images` & `/main-image`)

| Method | Endpoint | Purpose | Request |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/projects/{project_id}/images` | Upload up to 10 gallery images | `multipart/form-data` field `files` |
| `GET` | `/api/projects/{project_id}/images` | List gallery images ordered by `display_order` | Path: `project_id` |
| `DELETE` | `/api/projects/{project_id}/images/{image_id}` | Delete gallery image & Cloudinary asset | Path: `project_id`, `image_id` |
| `PUT` | `/api/projects/{project_id}/images/{image_id}/order` | Update image `display_order` (`>= 0`) | Body: `{"display_order": 1}` |
| `PUT` | `/api/projects/{project_id}/main-image` | Set main image from `image_id` or Cloudinary pair | Body: `{"image_id": 5}` or `{"secure_url": "...", "public_id": "..."}` |

### Uploads (`/api/uploads`)

| Method | Endpoint | Purpose | Request |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/uploads/image` | Upload single image to `real-estate/projects` | `multipart/form-data` field `file` |
| `POST` | `/api/uploads/images` | Upload up to 10 images to `real-estate/projects/gallery` | `multipart/form-data` field `files` |
| `DELETE` | `/api/uploads/image` | Delete Cloudinary image by `public_id` | Query: `public_id` |

### Enquiries (`/api/enquiries`)

| Method | Endpoint | Purpose | Request / Params |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/enquiries` | Submit customer enquiry (`201 Created`) | Body: `EnquiryCreate` |
| `GET` | `/api/enquiries` | List enquiries (newest first) | `skip`, `limit`, `status`, `property_name`, `property_category`, `search` |
| `GET` | `/api/enquiries/{enquiry_id}` | Get enquiry by ID | Path: `enquiry_id` |
| `PATCH` | `/api/enquiries/{enquiry_id}/status` | Update enquiry status | Body: `{"status": "Contacted"}` |
| `DELETE` | `/api/enquiries/{enquiry_id}` | Delete enquiry | Path: `enquiry_id` |

**Example: Submit Enquiry (`POST /api/enquiries`)**

```json
{
  "customer_name": "Aarav Sharma",
  "email": "aarav.sharma@example.com",
  "phone": "9876543210",
  "property_category": "Flats",
  "preferred_location": "Whitefield, Bengaluru",
  "property_name": "Sapphire Heights",
  "message": "Interested in a 3 BHK floor plan and site visit."
}
```

### Testimonials (`/api/testimonials`) & Dashboard (`/api/dashboard/stats`)

| Method | Endpoint | Purpose | Query / Path Params |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/testimonials` | Create testimonial | Body: `TestimonialCreate` (`name`, `quote` required) |
| `GET` | `/api/testimonials` | List testimonials | `skip`, `limit`, `status` (`bool`) |
| `GET` | `/api/testimonials/{testimonial_id}` | Get testimonial by ID | Path: `testimonial_id` |
| `PUT` | `/api/testimonials/{testimonial_id}` | Update testimonial | Path: `testimonial_id`; Body: `TestimonialUpdate` |
| `DELETE` | `/api/testimonials/{testimonial_id}` | Delete testimonial | Path: `testimonial_id` |
| `GET` | `/api/dashboard/stats` | Aggregated counts for admin dashboard | None |

### Common Error Responses

```json
{ "detail": "Project with id 999 not found." }
```

- `400 Bad Request`: Empty/invalid file upload, unsupported image type, or invalid slug input.
- `404 Not Found`: Referenced resource (`category`, `builder`, `project`, `image`, `enquiry`, `testimonial`) does not exist.
- `409 Conflict`: Duplicate name/slug, or attempting to delete a category that still has projects.
- `413 Content Too Large`: Uploaded image exceeds 5 MB.
- `422 Unprocessable Entity`: Pydantic field validation failure (e.g., invalid Indian mobile number or invalid status enum).

---

## Environment Configuration

Never commit `.env` or `.env.local` files containing real credentials.

### Backend (`backend/.env.example`)

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | **Yes** | — | PostgreSQL connection string (`postgresql+psycopg://...`) |
| `CLOUDINARY_URL` | **Yes** | — | Cloudinary URI (`cloudinary://API_KEY:API_SECRET@CLOUD_NAME`) |
| `ALLOWED_ORIGINS` | No | Localhost origins (`5173`, `5174`, `3000`) | Comma-separated list of allowed CORS origins |
| `SQLALCHEMY_ECHO` | No | `false` | Enables SQLAlchemy SQL query logging when `"true"` |
| `DB_POOL_SIZE` | No | `3` | SQLAlchemy connection pool size |
| `DB_MAX_OVERFLOW` | No | `2` | Maximum overflow connections above `DB_POOL_SIZE` |
| `DB_POOL_TIMEOUT` | No | `30` | Seconds to wait for a connection from the pool |
| `DB_POOL_RECYCLE` | No | `1800` | Seconds before recycling idle connections |

```env
# backend/.env.example
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:6543/postgres?sslmode=require
CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174,https://your-frontend.example.com
SQLALCHEMY_ECHO=false
DB_POOL_SIZE=3
DB_MAX_OVERFLOW=2
DB_POOL_TIMEOUT=30
DB_POOL_RECYCLE=1800
```

### Public Frontend (`frontend/.env.local`)

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | No | `https://property-sapphire-backend.onrender.com/` | Base URL of the FastAPI backend |

```env
# frontend/.env.local
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### Admin Frontend (`admin-frontend/.env.local`)

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | No | `http://127.0.0.1:8000` | Base URL of the FastAPI backend |

```env
# admin-frontend/.env.local
VITE_API_BASE_URL=http://127.0.0.1:8000
```

---

## Installation and Local Development

### Prerequisites

- **Python** 3.12+
- **Node.js** 18+ (or 20+) and **npm**
- A **Supabase PostgreSQL** database (or local PostgreSQL instance)
- A **Cloudinary** account

### 1. Clone Repository

```bash
git clone <repository-url>
cd "property saphhire"
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

- **Windows (PowerShell)**:
  ```powershell
  .\.venv\Scripts\Activate.ps1
  ```
- **macOS / Linux**:
  ```bash
  source .venv/bin/activate
  ```

Install dependencies, configure `.env`, run Alembic migrations, and start Uvicorn:

```bash
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your DATABASE_URL, CLOUDINARY_URL, and ALLOWED_ORIGINS
alembic upgrade head
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 3. Public Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
# Create .env.local with VITE_API_BASE_URL=http://127.0.0.1:8000
npm run dev -- --port 5173
```

### 4. Admin Frontend Setup

In a third terminal:

```bash
cd admin-frontend
npm install
# Create .env.local with VITE_API_BASE_URL=http://127.0.0.1:8000
npm run dev -- --port 5174
```

### Default Local Development URLs

| Service | URL | Notes |
| :--- | :--- | :--- |
| **Backend API** | `http://127.0.0.1:8000` | Swagger UI at `/docs`, health at `/health` |
| **Public Frontend** | `http://localhost:5173` | Vite dev server (proxies `/api` fallback if needed) |
| **Admin Frontend** | `http://localhost:5174` | Vite dev server (hash routing `#/dashboard`) |

---

## Deployment

### Backend Deployment on Render

The repository includes `render.yaml` at the root defining a Render Web Service (`real-estate-api`):

- **Runtime**: Python `3.12.0` (`plan: free`)
- **Root Directory**: `backend`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path**: `/health`
- **Pre-configured Env Vars**: `SQLALCHEMY_ECHO=false`, `DB_POOL_SIZE=3`, `DB_MAX_OVERFLOW=2`, `DB_POOL_TIMEOUT=30`, `DB_POOL_RECYCLE=1800`
- **Manual Secret Env Vars in Render Dashboard**: `DATABASE_URL`, `CLOUDINARY_URL`, `ALLOWED_ORIGINS`

> **Note**: Run `alembic upgrade head` against your production `DATABASE_URL` before or during release, as `render.yaml`'s `buildCommand` only runs `pip install -r requirements.txt`.

### Frontend & Admin Frontend Deployment

Both `frontend/` and `admin-frontend/` are standard Vite static SPAs (`npm run build` outputs to `dist/`). They can be deployed to any static host (e.g., Vercel, Netlify, Cloudflare Pages, or Render Static Sites):

- **Build Command**: `npm run build`
- **Publish Directory**: `dist`
- **Environment Variable**: Set `VITE_API_BASE_URL` to your deployed Render backend URL (e.g., `https://your-api.onrender.com`).
- **SPA Routing Note**:
  - `frontend/` uses `BrowserRouter`, so configure a rewrite rule on your static host redirecting all non-file routes to `/index.html`.
  - `admin-frontend/` uses hash routing (`#/...`), which works on static hosts without server-side rewrite rules.

### Supabase & Cloudinary Production Configuration

- **Supabase**: Use the Supabase **Transaction or Session Pooler** connection string (`port 6543` or `5432`) with `?sslmode=require` and `postgresql+psycopg://` driver prefix.
- **Cloudinary**: Copy your `CLOUDINARY_URL` from the Cloudinary Console and set it in Render's environment variables.

---

## Security and Performance

### Current Authentication and Authorization Status

> **Important**: Neither the FastAPI backend nor the Admin Frontend currently implements authentication, user accounts, JWT tokens, or role-based access control (RBAC). All `/api/*` endpoints—including create, update, delete, and enquiry listing routes—are publicly accessible to any origin permitted by CORS. Before exposing the Admin Frontend or write endpoints in production, add an authentication layer.

### Other Security & Performance Measures

- **Environment Variable Security**: Secrets (`DATABASE_URL`, `CLOUDINARY_URL`) are loaded via `python-dotenv` and excluded from Git via `.gitignore`.
- **Input & File Validation**: Pydantic v2 enforces strict field lengths, regexes (email & Indian mobile numbers), and allowed status enums. Image uploads enforce a 5 MB cap, max 10 files per batch, extension/MIME checks, and binary magic-byte inspection.
- **CORS**: Restricted via `ALLOWED_ORIGINS` (defaults to local dev ports).
- **Cloudinary Optimization**: Stored assets are capped to preset dimensions (`main`: 1600x1200, `gallery`: 1200x900, `thumbnail`: 400x300) and delivered with `f_auto`, `q_auto:good`, and `c_limit`.
- **Database & HTTP Caching**:
  - Eager loading (`joinedload`, `selectinload`) prevents N+1 queries on project listings.
  - `Cache-Control: public, max-age=60, stale-while-revalidate=30` is applied to `GET` responses for `/api/categories`, `/api/projects`, `/api/builders`, and `/api/testimonials`.
  - `Cache-Control: no-store` is applied to `/api/enquiries` and `/api/dashboard`.
- **Render Free-Instance Considerations**: Free Render web services spin down after inactivity (causing a cold-start delay on the first request). `/health` intentionally avoids querying PostgreSQL so health checks remain fast, and `DB_POOL_SIZE=3` / `DB_MAX_OVERFLOW=2` keeps connection usage within free-tier database limits.

---

## Troubleshooting

| Issue | Likely Cause & Resolution |
| :--- | :--- |
| **`ValueError: DATABASE_URL is missing`** | Ensure `backend/.env` exists and defines `DATABASE_URL`. |
| **`ValueError: CLOUDINARY_URL is missing`** | Ensure `backend/.env` defines `CLOUDINARY_URL=cloudinary://KEY:SECRET@CLOUD_NAME`. |
| **Database connection / SSL error** | Verify Supabase credentials, ensure `?sslmode=require` is appended, and use `postgresql+psycopg://` as the scheme. Test with `GET /db-check`. |
| **Missing table or column errors** | Run `alembic upgrade head` inside `backend/` with the virtual environment activated. |
| **CORS errors in browser console** | Add the exact frontend origin (including protocol and port, without trailing slash) to `ALLOWED_ORIGINS` in `backend/.env` or Render env vars, then restart the backend. |
| **Frontend cannot reach local backend** | Check `VITE_API_BASE_URL` in `frontend/.env.local` or `admin-frontend/.env.local`. Note that `frontend/vite.config.js` proxies `/api` to the Render URL by default when Vite's fallback proxy triggers. |
| **Image upload fails (400 / 413)** | Confirm the file is a valid JPG, JPEG, PNG, or WEBP under 5 MB, and batches do not exceed 10 files. |
| **Render deployment spins down** | Expected on Render's free plan after 15 minutes of inactivity; the first request after idle takes ~30–50 seconds. |

---

## Future Improvements

The following enhancements are **not yet implemented** and represent recommended next steps:

- **Authentication & Authorization**: Add JWT or session-based authentication on the FastAPI backend and a login flow in `admin-frontend/` to protect admin CRUD, upload, and enquiry endpoints.
- **Admin Settings Page**: Implement the currently stubbed `#/settings` section in `admin-frontend/src/App.jsx`.
- **Automated Test Suite**: Add `pytest` unit/integration tests for FastAPI routers and services, and Vitest/Playwright tests for both React frontends.
- **Rate Limiting & Bot Protection**: Add rate limiting and CAPTCHA/honeypot protection on `POST /api/enquiries`.
- **Email / Webhook Notifications**: Trigger instant email or CRM notifications when new enquiries are submitted.
