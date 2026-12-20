<<<<<<< HEAD
# 🛍️ MegaKart

> **A Modern E-Commerce Storefront & Shopping Experience**
>
> Discover products, explore collections, manage your shopping experience, and experience a modern digital storefront built with Next.js, React, TypeScript, and TanStack Query.

**Built with:** Next.js · React · TypeScript · Redux Toolkit · Zustand · TanStack Query

---

## 📌 About the Project

**MegaKart** is a modern, responsive e-commerce frontend application designed to simulate a complete online shopping experience.

The project focuses on building a feature-rich storefront with advanced product discovery, interactive shopping workflows, state management, asynchronous data operations, and a polished user interface.

Developed as an advanced frontend internship and portfolio project, MegaKart demonstrates how modern frontend technologies can be combined to create a modular, maintainable, and user-friendly e-commerce application.

The application brings together two major experiences:

- **Customer Storefront:** Product discovery, shopping cart, wishlist, checkout, customer account, and order tracking.
- **Admin Dashboard:** Product management, order management, customer directory, campaigns, and store configuration interfaces.

### 🎯 Project Scope

MegaKart is a **frontend-focused demonstration project**.

- Product catalogue and store content use local JSON data and frontend data sources.
- Selected application data persists through browser storage.
- Authentication and payment workflows are simulated.
- Order processing, inventory, and delivery tracking are demonstration workflows.
- The Contact Us form uses a server-side Resend email integration.
- No production commerce backend, centralized database, real payment gateway, or real shipping integration is included.

---

## ✨ Key Features

### 🛍️ Product Discovery

- Modern product listing and browsing experience.
- Category-based and brand-based navigation.
- Search functionality with suggestions.
- Product filtering and sorting.
- Pagination for product listings.
- Featured products and promotional sections.
- Dynamic product discovery through query-based data operations.

### 📦 Product Details

- Detailed product information.
- Interactive product image gallery.
- Product variants and selection options.
- Pricing and availability information.
- Related product recommendations.
- Add-to-cart and wishlist actions.
- Recently viewed product support.

### 🛒 Shopping Cart

- Add and remove products.
- Update product quantities.
- Dynamic cart calculations.
- Subtotal and order summary.
- Persistent cart experience.
- Synchronized shopping state across relevant application components.

### ❤️ Wishlist

- Save favourite products.
- Remove products from the wishlist.
- Move products from wishlist to cart.
- Persist selected wishlist data in the browser.

### ⚖️ Product Comparison

- Compare multiple products.
- View product specifications together.
- Identify differences between selected products.
- Manage products in the comparison list.

### 🕘 Recently Viewed Products

- Track recently visited products.
- Display browsing history.
- Quickly revisit previously viewed products.

### 💳 Checkout Experience

- Structured checkout workflow.
- Customer information and address selection.
- Order summary and pricing breakdown.
- Simulated payment experience.
- Order creation through the demonstration workflow.
- Order confirmation screen.

### 👤 Customer Dashboard

- Customer account overview.
- Profile and account settings interface.
- Address management.
- Order history.
- Customer account navigation.

### 🚚 Order Tracking

- Order status overview.
- Visual order progress timeline.
- Delivery status updates within the demonstration workflow.

**Demonstration Order Status Flow:**

`Confirmed → Processing → Packed → Dispatched → Out for Delivery → Delivered`

### ✉️ Contact & Support

- Dedicated Contact Us page.
- Contact form for visitor name, email, subject, and message.
- Server-side email delivery through the Resend API.
- Server-side Zod validation.
- Loading, success, and error feedback.
- Visitor email configured as the reply-to address.
- Basic honeypot and in-process rate limiting for spam resistance.

**Email Integration Requirements:**

- A valid Resend API key.
- A permitted sender email address.
- Server-side environment configuration.

The Resend testing sender has recipient restrictions. General public-recipient delivery requires a verified sending domain and appropriate sender configuration.

### ⚙️ Admin Dashboard

- Administrative dashboard interface.
- Product management.
- Add and update product information.
- Manage product listings.
- Order management interface.
- Customer directory.
- Campaign management interface.
- Store configuration interface.
- Admin-managed catalogue data for supported local workflows.

**Note:** Administrative features operate within the project's frontend demonstration and browser-local data architecture. They are not connected to a production commerce administration backend.

### 🎨 User Interface & Experience

- Premium purple and violet visual identity.
- Modern and clean interface.
- Light and dark themes.
- Charcoal-violet dark theme surfaces.
- Responsive layouts for desktop, tablet, and mobile.
- Interactive components and smooth animations.
- Consistent spacing, typography, and visual hierarchy.
- Touch-friendly controls and responsive navigation.

---

## 🧰 Tech Stack

MegaKart uses modern frontend technologies to build a structured, maintainable, and interactive application.

### Core Technologies

| Technology | Version | Purpose |
|---|---:|---|
| Next.js | 16.4.6 | React framework and application routing |
| React | 19.3.1 | Component-based UI development |
| React DOM | 19.3.1 | React rendering |
| TypeScript | 6.0.3 | Static typing and maintainability |
| Tailwind CSS | 4.3.5 | Utility-first styling |
| Node.js | — | JavaScript runtime |
| npm | — | Package management |

### State Management & Data Operations

| Technology | Version | Purpose |
|---|---:|---|
| Redux Toolkit | 2.15.0 | Global client-side shopping state |
| React Redux | 9.2.0 | Redux integration with React |
| Zustand | 5.1.0 | Lightweight application state |
| TanStack Query | 5.108.4 | Data fetching, caching, and mutations |
| Zod | 4.6.7 | Schema validation |

### UI & Experience

| Technology | Version | Purpose |
|---|---:|---|
| Framer Motion | 14.14.0 | Animations and transitions |
| Lucide React | 1.67.0 | Icon library |
| Base UI React | 1.3.0+ | Accessible UI primitives |
| Radix UI Slot | 1.2.4+ | Component composition |
| Sonner | 2.0.7+ | Toast notifications |
| React Router DOM | 7.18.7 | Routing utilities in the shopping-experience module |

### Additional Utilities

| Package | Purpose |
|---|---|
| `clsx` | Conditional class management |
| `tailwind-merge` | Tailwind class conflict resolution |
| `class-variance-authority` | Component variant management |
| `tw-animate-css` | Animation utilities |
| `shadcn` | UI component tooling |

### Development & Testing

| Technology | Version | Purpose |
|---|---:|---|
| ESLint | 9.39.5 | Code quality and linting |
| eslint-config-next | 16.4.6 | Next.js ESLint configuration |
| Playwright | 1.65.1 | Browser smoke testing |
| TypeScript | 6.0.3 | Type checking |

**Email Service:** Resend is integrated through a server-side HTTP API route. It is not listed as an installed npm package dependency.

---

## 🏗️ Application Architecture

MegaKart follows a modular frontend architecture that separates application routes, reusable components, state management, data access, and validation.

### High-Level Architecture

```text
                     MegaKart Application
                              |
                +-------------+-------------+
                |                           |
          Customer Store              Admin Dashboard
                |                           |
                +-------------+-------------+
                              |
                       Next.js App Router
                              |
                      Reusable Components
                              |
             +----------------+----------------+
             |                |                |
        Redux Toolkit      Zustand       TanStack Query
             |                |                |
             +----------------+----------------+
                              |
                       Application Layer
                              |
                 Repository / Query Layer
                              |
                  JSON Data & Local Records
                              |
                       Browser Storage
```

### Application Data Flow

```text
User Interaction
       |
       v
React Component
       |
       v
Action / Query / Mutation
       |
       v
State Management Layer
       |
       v
Repository / Data Source
       |
       v
Data Update / Cache Synchronization
       |
       v
UI Re-render
```

### Admin Product Management Flow

```text
Admin Dashboard
       |
       v
Product Management
       |
       v
Create / Update / Delete Product
       |
       v
Validation
       |
       v
Data Mutation
       |
       v
Cache / Local Data Synchronization
       |
       v
Updated Store Catalogue
```

### Checkout & Order Flow

```text
Product Discovery
       |
       v
Product Details
       |
       v
Shopping Cart
       |
       v
Checkout
       |
       v
Customer & Address Details
       |
       v
Simulated Payment
       |
       v
Order Creation
       |
       v
Order Confirmation
       |
       v
Order Tracking
```

---

## 🧠 State Management Strategy

MegaKart uses multiple state management solutions according to the responsibility of each type of application data.

| Technology | Responsibility |
|---|---|
| Redux Toolkit | Global client-side shopping state |
| Zustand | Lightweight and persisted application state |
| TanStack Query | Server-style data fetching, caching, and mutations |
| Zod | Data and form validation |
| Browser Storage | Selected local persistence |

### 🔄 TanStack Query Integration

TanStack Query is used to manage server-style data operations and improve data synchronization.

Key responsibilities include:

- Product and category data fetching.
- Product detail queries.
- Search-related data operations.
- Filtering, sorting, and pagination.
- Query caching and stale-data management.
- Mutation handling.
- Cache invalidation after data changes.
- Loading, error, and empty states.
- Request cancellation and stale-response protection where implemented.
- Optimistic updates with rollback where implemented.

### 🛒 Client-Side State Management

**Redux Toolkit** manages global shopping interactions, including cart, wishlist, comparison, and related client-side state.

**Zustand** manages lightweight application state, including supported authentication demonstration state, orders, and recently viewed products.

**TanStack Query** manages server-style data operations, including fetching, caching, and mutation synchronization.

This separation helps distinguish interactive client-side state from asynchronous data operations.

---

## 📁 Project Structure

The following structure reflects the project's application architecture and verified source files.

```text
🛍️ MegaKart/
│
├── 📁 public/
│   └── 📁 images/
│       ├── 📁 products/
│       │   └── 🖼️ placeholder.svg
│       └── 🖼️ megakart-logo.png
│
├── 📁 src/
│   │
│   ├── 📁 app/
│   │   │
│   │   ├── 📁 (admin)/
│   │   │   └── 📁 admin/
│   │   │       ├── 📁 campaigns/
│   │   │       │   └── 📄 page.tsx
│   │   │       ├── 📁 customers/
│   │   │       │   └── 📄 page.tsx
│   │   │       ├── 📁 orders/
│   │   │       │   └── 📄 page.tsx
│   │   │       ├── 📁 products/
│   │   │       │   └── 📄 page.tsx
│   │   │       ├── 📁 store-settings/
│   │   │       │   └── 📄 page.tsx
│   │   │       ├── 📄 layout.tsx
│   │   │       └── 📄 page.tsx
│   │   │
│   │   ├── 📁 (store)/
│   │   │   ├── 📁 [slug]/
│   │   │   │   ├── 📄 brand-view.tsx
│   │   │   │   ├── 📄 category-view.tsx
│   │   │   │   ├── 📄 loading.tsx
│   │   │   │   ├── 📄 page.tsx
│   │   │   │   └── 📄 product-detail-view.tsx
│   │   │   │
│   │   │   ├── 📁 about/
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 account/
│   │   │   │   ├── 📁 addresses/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   ├── 📁 orders/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   ├── 📁 settings/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   ├── 📄 layout.tsx
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 auth/
│   │   │   │   ├── 📁 forgot-password/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   ├── 📁 login/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   ├── 📁 register/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   └── 📄 layout.tsx
│   │   │   ├── 📁 blog/
│   │   │   │   ├── 📁 [slug]/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 brands/
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 cart/
│   │   │   │   ├── 📄 layout.tsx
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 checkout/
│   │   │   │   ├── 📁 success/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   ├── 📄 layout.tsx
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 compare/
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 contact/
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 faq/
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 pages/
│   │   │   │   ├── 📁 [slug]/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 policies/
│   │   │   │   ├── 📁 privacy/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   ├── 📁 returns/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   ├── 📁 shipping/
│   │   │   │   │   └── 📄 page.tsx
│   │   │   │   └── 📁 terms/
│   │   │   │       └── 📄 page.tsx
│   │   │   ├── 📁 recently-viewed/
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 search/
│   │   │   │   ├── 📄 loading.tsx
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 shop/
│   │   │   │   ├── 📄 loading.tsx
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 shopping-experience/
│   │   │   │   └── 📁 [...path]/
│   │   │   │       └── 📄 page.tsx
│   │   │   ├── 📁 track-order/
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📁 wishlist/
│   │   │   │   ├── 📄 layout.tsx
│   │   │   │   └── 📄 page.tsx
│   │   │   ├── 📄 error.tsx
│   │   │   ├── 📄 layout.tsx
│   │   │   └── 📄 page.tsx
│   │   │
│   │   ├── 📁 api/
│   │   │   └── 📁 contact/
│   │   │       └── 📄 route.ts
│   │   │
│   │   ├── 📄 error.tsx
│   │   ├── 🖼️ favicon.ico
│   │   ├── 📄 globals.css
│   │   ├── 📄 layout.tsx
│   │   ├── 📄 not-found.tsx
│   │   ├── 📄 robots.ts
│   │   └── 📄 sitemap.ts
│   │
│   ├── 📁 components/
│   │   ├── 📁 auth/
│   │   │   └── 📄 auth-card-layout.tsx
│   │   ├── 📁 cart/
│   │   │   ├── 📄 cart-drawer.tsx
│   │   │   ├── 📄 cart-item.tsx
│   │   │   └── 📄 cart-summary.tsx
│   │   ├── 📁 home/
│   │   │   ├── 📄 campaign-slider.tsx
│   │   │   ├── 📄 query-category-grid.tsx
│   │   │   └── 📄 query-featured-products.tsx
│   │   ├── 📁 layout/
│   │   │   ├── 📄 announcement-bar.tsx
│   │   │   ├── 📄 back-to-top.tsx
│   │   │   ├── 📄 delivery-location.tsx
│   │   │   ├── 📄 footer.tsx
│   │   │   ├── 📄 header.tsx
│   │   │   ├── 📄 newsletter-form.tsx
│   │   │   ├── 📄 page-transition.tsx
│   │   │   ├── 📄 query-brands-list.tsx
│   │   │   └── 📄 theme-toggle.tsx
│   │   ├── 📁 products/
│   │   │   ├── 📄 local-product-page.tsx
│   │   │   ├── 📄 pagination.tsx
│   │   │   ├── 📄 product-card.tsx
│   │   │   ├── 📄 product-gallery.tsx
│   │   │   ├── 📄 product-grid.tsx
│   │   │   ├── 📄 quantity-selector.tsx
│   │   │   ├── 📄 query-product-results.tsx
│   │   │   ├── 📄 recently-viewed.tsx
│   │   │   ├── 📄 sort-dropdown.tsx
│   │   │   ├── 📄 star-rating.tsx
│   │   │   ├── 📄 trust-signals.tsx
│   │   │   └── 📄 variant-selector.tsx
│   │   ├── 📁 search/
│   │   │   ├── 📄 query-search-results.tsx
│   │   │   └── 📄 search-modal.tsx
│   │   ├── 📁 shopping-experience/
│   │   │   ├── 📄 react-router-store-checkout.tsx
│   │   │   └── 📄 react-router-store.tsx
│   │   └── 📁 ui/
│   │       ├── 📄 accordion.tsx
│   │       ├── 📄 alert.tsx
│   │       ├── 📄 avatar.tsx
│   │       ├── 📄 badge.tsx
│   │       ├── 📄 breadcrumb.tsx
│   │       ├── 📄 buttons.tsx
│   │       ├── 📄 card.tsx
│   │       ├── 📄 dialog.tsx
│   │       ├── 📄 dropdown-menu.tsx
│   │       ├── 📄 empty-state.tsx
│   │       ├── 📄 input.tsx
│   │       ├── 📄 label.tsx
│   │       ├── 📄 navigation-menu.tsx
│   │       ├── 📄 order-status-badge.tsx
│   │       ├── 📄 page-header.tsx
│   │       ├── 📄 product-images.tsx
│   │       ├── 📄 select.tsx
│   │       ├── 📄 separator.tsx
│   │       ├── 📄 sheet.tsx
│   │       ├── 📄 skeleton.tsx
│   │       ├── 📄 table.tsx
│   │       ├── 📄 tabs.tsx
│   │       └── 📄 textarea.tsx
│   │
│   ├── 📁 data/
│   │   ├── 📋 blog.json
│   │   ├── 📋 pages.json
│   │   └── 📋 products.json
│   │
│   ├── 📁 hooks/
│   │   ├── 📄 use-auth-guard.ts
│   │   └── 📄 use-hydrated.ts
│   │
│   ├── 📁 lib/
│   │   ├── 📁 checkout/
│   │   │   ├── 📄 demo-provider.ts
│   │   │   └── 📄 index.ts
│   │   ├── 📁 queries/
│   │   │   ├── 📄 hooks.ts
│   │   │   ├── 📄 index.ts
│   │   │   ├── 📄 keys.ts
│   │   │   └── 📄 orders.ts
│   │   ├── 📁 repositories/
│   │   │   ├── 📄 index.ts
│   │   │   ├── 📄 json-blog-repository.ts
│   │   │   ├── 📄 json-brand-repository.ts
│   │   │   ├── 📄 json-category-repository.ts
│   │   │   ├── 📄 json-page-repository.ts
│   │   │   └── 📄 json-product-repository.ts
│   │   ├── 📁 validators/
│   │   │   └── 📄 index.ts
│   │   ├── 📄 admin-catalog.ts
│   │   ├── 📄 analytics.ts
│   │   ├── 📄 config.ts
│   │   ├── 📄 constants.ts
│   │   ├── 📄 delivery-pins.ts
│   │   ├── 📄 env.ts
│   │   ├── 📄 navigation.ts
│   │   ├── 📄 redirects.ts
│   │   ├── 📄 structured-data.ts
│   │   └── 📄 utils.ts
│   │
│   ├── 📁 localization/
│   │   └── 📄 ui-copy.ts
│   │
│   ├── 📁 providers/
│   │   └── 📄 app-providers.tsx
│   │
│   ├── 📁 store/
│   │   ├── 📄 auth.ts
│   │   ├── 📄 cart.ts
│   │   ├── 📄 orders.ts
│   │   ├── 📄 recently-viewed.ts
│   │   ├── 📄 redux-store.ts
│   │   ├── 📄 wishlist-types.ts
│   │   └── 📄 wishlist.ts
│   │
│   ├── 📁 types/
│   │   └── 📄 index.ts
│   │
│   └── 📄 proxy.ts
│
├── 📁 tests/
│   ├── 📄 smoke-test.mjs
│   └── 📄 source-contract-test.mjs
│
├── ⚙️ .env.example
├── ⚙️ .gitignore
├── ⚙️ components.json
├── ⚙️ eslint.config.mjs
├── ⚙️ next.config.ts
├── 📄 package.json
├── ⚙️ postcss.config.mjs
├── 📄 README.md
└── ⚙️ tsconfig.json
```

**Structure Notes:**

- `(admin)` and `(store)` are Next.js route groups and do not appear in public URLs.
- `[slug]` and `[...path]` are dynamic route segments.
- `.next/` and `node_modules/` are generated or installed directories and are intentionally excluded.
- `.env.local` is intentionally excluded because it can contain private credentials.
- The tree highlights the verified source architecture rather than every generated or local development file.

---

## 🧭 Application Routes

MegaKart separates its customer-facing storefront and administrative dashboard using Next.js App Router route groups.

### 🛍️ Customer Storefront

| Route | Description |
|---|---|
| `/` | Store homepage |
| `/shop` | Product listing |
| `/[slug]` | Dynamic product, category, or brand page |
| `/search` | Product search results |
| `/brands` | Brand discovery |
| `/cart` | Shopping cart |
| `/wishlist` | Saved products |
| `/compare` | Product comparison |
| `/recently-viewed` | Recently viewed products |
| `/checkout` | Checkout workflow |
| `/checkout/success` | Order confirmation |
| `/track-order` | Order tracking |
| `/about` | About the store |
| `/contact` | Contact and support |
| `/faq` | Frequently asked questions |

### 👤 Customer Account & Authentication

| Route | Description |
|---|---|
| `/auth/login` | Login interface |
| `/auth/register` | Registration interface |
| `/auth/forgot-password` | Password recovery interface |
| `/account` | Customer account overview |
| `/account/addresses` | Address management |
| `/account/orders` | Order history |
| `/account/settings` | Account settings |

### 📰 Content & Information

| Route | Description |
|---|---|
| `/blog` | Blog listing |
| `/blog/[slug]` | Individual blog article |
| `/pages` | Informational pages |
| `/pages/[slug]` | Dynamic informational page |
| `/policies/privacy` | Privacy policy |
| `/policies/returns` | Return policy |
| `/policies/shipping` | Shipping policy |
| `/policies/terms` | Terms and conditions |

### 🧪 Additional Shopping Experience

| Route | Description |
|---|---|
| `/shopping-experience/[...path]` | Dedicated shopping experience module |

### ⚙️ Admin Dashboard

| Route | Description |
|---|---|
| `/admin` | Admin overview |
| `/admin/products` | Product management |
| `/admin/orders` | Order management |
| `/admin/customers` | Customer management |
| `/admin/campaigns` | Campaign management |
| `/admin/store-settings` | Store configuration |

### 🔌 API Route

| Route | Method | Purpose |
|---|---|---|
| `/api/contact` | POST | Contact form submission and server-side email delivery |

---

## 🛡️ Validation & Error Handling

MegaKart uses structured validation and user feedback to improve application reliability.

Key areas include:

- Schema-based validation with Zod.
- Form input validation.
- Product and shopping data validation.
- Loading states.
- Error states.
- Empty states.
- User feedback through toast notifications.
- Mutation error handling.
- Safe state updates where implemented.
- Contact API request validation and input sanitization.

---

## 💾 Data Persistence

MegaKart uses different application state and browser persistence mechanisms according to the data requirements.

| Storage / Layer | Purpose |
|---|---|
| Redux Toolkit | Global client-side shopping state |
| Zustand | Lightweight application state |
| TanStack Query Cache | Server-style query data |
| Local Storage | Selected persistent browser data |
| Session Storage | Session-scoped data where implemented |
| JSON Data Sources | Local catalogue and content data |

**Important:** Browser-local persistence is not equivalent to a centralized database. Data is not automatically shared between different users or devices.

Clearing browser storage can remove locally persisted demonstration data.

---

## ✉️ Contact Email Configuration

MegaKart uses a server-side API route to send Contact Us form submissions through Resend.

### Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_BASE_URL=http://localhost:3000

RESEND_API_KEY=re_your_resend_api_key
CONTACT_EMAIL=your-email@example.com
CONTACT_FROM_EMAIL=onboarding@resend.dev
```

### Configuration Guide

1. Create a Resend account.
2. Generate an API key.
3. Add the API key to `.env.local`.
4. Configure the contact recipient email.
5. Configure an allowed sender address.
6. Restart the development server after changing environment variables.

### Security Notes

- Never expose `RESEND_API_KEY` using a `NEXT_PUBLIC_` prefix.
- Never commit `.env.local` or production secret files.
- Keep `.env.example` limited to safe placeholder values.
- Use a verified sending domain for general production email delivery.
- The in-process rate limiter is a basic demonstration safeguard, not a distributed production rate-limiting solution.

---

## 🧪 Quality Verification

MegaKart includes automated development and verification checks to help maintain application reliability.

### Verification Commands

```bash
npm run typecheck
npm run lint
npm run test:contracts
npm run test:smoke
npm run build
```

### 📊 Reported Verification Results

The following results were recorded during the project's reported verification run.

| Verification | Reported Result |
|---|---|
| TypeScript Typecheck | Passed |
| ESLint | Passed |
| Source Contract Tests | Passed |
| Desktop Smoke Tests | 44 Passed |
| Mobile Smoke Tests | 44 Passed |
| Production Build | Passed |

### Desktop & Mobile Smoke Tests

| Test Environment | Viewport | Passed |
|---|---|---:|
| Desktop | 1280 × 900 | 44 |
| Mobile | 375 × 812 | 44 |
| **Total** | — | **88** |

### Source Contract Test Coverage

The reported contract tests covered:

- Dependency and project configuration contracts.
- Selected application routes.
- Catalogue data.
- Query cancellation wiring.
- Reusable query-hook contracts.
- Debounced search.
- Mutation and cache synchronization contracts.
- Related source-level integration checks.

### Production Build

The reported production build completed successfully with:

- Next.js 16.4.6.
- Turbopack.
- TypeScript validation.
- 72 of 72 static pages generated.

### Manual Workflow Verification

The following demonstration workflow was also manually tested:

```text
Admin Product Creation
        |
        v
Customer Product Discovery
        |
        v
Add to Cart
        |
        v
Checkout
        |
        v
Simulated Payment
        |
        v
Order Creation
        |
        v
Order Confirmation
        |
        v
Delivery Tracking
```

**Testing Scope:** Smoke and source contract tests provide useful automated verification. They do not represent complete end-to-end testing of every user interaction, production integration, or real commerce service.

The verification figures above are historical reported results, not a guarantee that the current repository has been re-tested after every subsequent change.

---

## 🎯 Demo Workflow

A typical demonstration of MegaKart can follow this sequence:

1. Open the homepage.
2. Explore featured products and categories.
3. Search for a product.
4. Apply filters and sorting.
5. Open a product details page.
6. Select available product options.
7. Add the product to the wishlist.
8. Add the product to the shopping cart.
9. Update cart quantities.
10. Continue to checkout.
11. Complete the simulated payment workflow.
12. View the order confirmation.
13. Open the customer dashboard.
14. View order history and tracking progress.
15. Open the admin dashboard.
16. Create or update a product.
17. Verify the updated product in the storefront.

---

## 🎨 Design Philosophy

MegaKart focuses on delivering a premium shopping experience through thoughtful visual design, consistent components, and intuitive interaction patterns.

### 💜 Visual Identity

- Primary visual direction: Purple and violet.
- Clean and modern layouts.
- Strong visual hierarchy.
- Consistent typography.
- Balanced spacing.
- Product-focused presentation.
- Clear navigation and user feedback.

### ☀️ Light Theme

- Clean and bright interface.
- Soft neutral surfaces.
- Clear product presentation.
- Balanced contrast and readability.

### 🌙 Dark Theme

- Charcoal-violet surfaces.
- Comfortable contrast.
- Consistent component styling.
- Reduced visual harshness compared with pure-black surfaces.

### ✨ Interaction Design

- Smooth transitions and animations.
- Responsive navigation.
- Interactive product cards.
- Shopping drawers and dialogs where implemented.
- Clear feedback for user actions.
- Touch-friendly mobile controls.

---

## 📱 Responsive Design & Accessibility

MegaKart is designed to support different screen sizes and interaction environments.

### Responsive Experience

- Desktop layouts.
- Tablet layouts.
- Mobile-friendly navigation.
- Flexible product grids.
- Responsive shopping components.
- Touch-friendly controls.
- Adaptable dashboard layouts.

### Accessibility Considerations

- Semantic page structure.
- Clear interface labels.
- Keyboard interaction where supported.
- Visible focus states where implemented.
- Appropriate contrast considerations.
- Accessible UI primitives where used.

---

## 🏆 Project Highlights

MegaKart demonstrates practical frontend development skills across multiple areas.

- Advanced e-commerce interface development.
- Modular Next.js App Router architecture.
- TypeScript-based application development.
- Reusable React component design.
- Redux Toolkit and Zustand state management.
- TanStack Query integration.
- Query caching and mutation workflows.
- Optimistic updates and cache synchronization where implemented.
- Search, filtering, sorting, and pagination.
- Form and data validation.
- Responsive UI development.
- Interactive shopping workflows.
- Admin dashboard development.
- Browser-side data persistence.
- Server-side contact email integration.
- Automated source contract and browser smoke testing.

---

## 📚 Key Learning Outcomes

Building MegaKart provided practical experience in:

- Designing a multi-page frontend application.
- Organizing reusable React components.
- Working with Next.js App Router and dynamic routes.
- Managing complex client-side state.
- Integrating TanStack Query into an application architecture.
- Handling asynchronous data operations.
- Implementing optimistic updates and cache synchronization where supported.
- Managing product discovery and shopping workflows.
- Building responsive interfaces.
- Handling validation and error states.
- Integrating a server-side email API.
- Structuring maintainable frontend code.
- Testing application behavior and production builds.

---

## 🔮 Future Improvements

The following improvements can extend MegaKart beyond its current frontend demonstration scope.

- Secure backend authentication.
- Centralized database integration.
- Real payment gateway integration.
- Real delivery and shipment APIs.
- Server-side inventory management.
- Multi-user data synchronization.
- Production-grade role-based access control.
- Advanced analytics dashboard.
- Real-time notifications.
- Distributed rate limiting.
- Production monitoring and logging.
- Expanded automated end-to-end testing.
- Further performance optimization.

---

## ⚠️ Important Notes & Limitations

- MegaKart is a frontend-focused demonstration project.
- Authentication workflows are not a substitute for production security.
- Payment processing is simulated.
- Order and delivery workflows are demonstrations.
- Browser-local data does not provide centralized multi-user synchronization.
- No real payment credentials or sensitive customer information should be used.
- Contact email delivery requires valid server-side Resend configuration.
- The basic in-process rate limiter is not suitable as a complete production abuse-prevention system.
- External product images or other remote assets may require an internet connection.
- The localization directory contains UI copy organization; it should not be interpreted as proof of a complete runtime translation system.

---

## 👨‍💻 Author

**Ravi Yadav**

---

**MegaKart — Building a Better Digital Shopping Experience.** 💜

*Designed with attention to detail. Built with modern frontend technologies.*
=======
# VhBuyio-Frontend-Internship-Task-7---MegaKart-E-Commerce
>>>>>>> 6f66b691fbb0b7203a6549bdc6e5a5e0ab2ebe0c
