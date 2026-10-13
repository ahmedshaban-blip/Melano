# Melano – Luxury Cosmetics E-Commerce Platform

A modern, luxurious e-commerce platform for high-end cosmetics built with **React 19**, **Vite 8**, and **Supabase**. Melano combines a refined customer storefront with a streamlined admin dashboard, delivering an elegant shopping and store management experience.

**Live Demo:** [https://melano-nu.vercel.app](https://melano-nu.vercel.app)

---

## 🎯 Overview

Melano is designed to serve two primary user groups:

- **Customers**: Browse, discover, and purchase luxury cosmetics through a polished, mobile-friendly storefront
- **Store Administrators**: Manage products, inventory, pricing, and discounts through an intuitive admin dashboard

The platform emphasizes **luxury through restraint**, using premium design principles like careful typography, warm neutrals, and thoughtful spacing to communicate quality and sophistication.

---

## ✨ Key Features

### Customer Storefront
- **Product Discovery**: Browse collections, categories, brands, offers, and detailed product pages
- **Search**: Search the catalog and preserve the search context when authentication is needed for an unavailable-product request
- **Shopping Cart**: Add items to cart with real-time updates
- **Wishlist**: Save favorite items for later
- **Secure Checkout**: Multiple payment options (cash on delivery, wallet, InstaPay) with explicit payment method storage
- **Interactive Order Tracking**: Visual 4-stage stepper (`new` ➔ `processing` ➔ `shipped` ➔ `delivered`), express 1-click re-ordering, WhatsApp customer service contact, and itemized financial breakdown matching checkout (`المجموع الفرعي`, `الشحن`, `رسوم الدفع عند الاستلام`, `طريقة الدفع`, `الإجمالي`)
- **User Accounts**: Sign up and login with Google authentication
- **Unavailable Product Requests**: Signed-in customers can request a callback for searches with no catalog matches, using an Egyptian phone number and explicit contact consent
- **Responsive and installable experience**: Optimized for mobile, tablet, and desktop, with PWA assets and page-level SEO metadata

### Admin Dashboard
- **Product Management**: Create, read, update, and delete products
- **Inventory Tracking**: Manage stock levels across categories
- **Pricing & Discounts**: Set prices and configure promotional offers
- **Order Management & Global Search**: Review order details with reactive URL auto-opening from Command Palette (`Ctrl + K`), dynamic Supabase `settings` integration (`shipping_fee`, `cod_fee`), and unified financial breakdown
- **Category Management**: Organize products by brand and category
- **Analytics & Reports**: Monitor sales and inventory performance
- **Search Insights & Availability Requests**: Review zero-result searches and manage notify-me requests with realtime updates, manual WhatsApp/phone actions, notes, status transitions, and product links
- **Operational Notifications**: Realtime low-stock and availability-request notifications with dashboard links and browser-notification support

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend Framework** | React 19 with React Router 7 |
| **Build Tool** | Vite 8 |
| **Backend & Database** | Supabase (PostgreSQL) |
| **Spreadsheet Support** | XLSX for inventory imports/exports |
| **Code Quality** | ESLint with React & Hooks plugins |
| **Testing** | Vitest + React Testing Library |
| **End-to-End Testing** | Playwright |
| **Deployment** | Vercel |

### Core Dependencies
```json
{
  "react": "^19.2.6",
  "react-dom": "^19.2.6",
  "react-router-dom": "^7.18.0",
  "@supabase/supabase-js": "^2.108.2",
  "xlsx": "https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz"
}
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 20+ (with npm)
- **Supabase Account** (for database & authentication)
- **Environment Variables** configured (see `.env.example`)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/ahmedshaban-blip/Melano.git
   cd Melano
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`

---

## 📦 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with hot module reload |
| `npm run build` | Build the production bundle and generate `public/sitemap.xml` |
| `npm run lint` | Check code quality with ESLint |
| `npm run preview` | Preview production build locally |
| `npm run test` | Run tests with Vitest |
| `npm run test:e2e` | Run Playwright end-to-end tests |

---

## 📁 Project Structure

```
Melano/
├── src/                    # React application source
│   ├── main.jsx            # Application entry point
│   ├── app/                # App shell and router configuration
│   ├── components/         # Shared UI, layouts, and auth boundaries
│   ├── context/            # Cart, authentication barrier, and realtime state
│   ├── pages/              # Storefront, checkout, auth, account, and admin routes
│   ├── services/           # Supabase data access and business rules
│   └── styles/             # Shared tokens, base styles, utilities, and admin styles
├── public/                # Static assets
├── Design/                # Brand & UX documentation
│   ├── milano_luxury_cosmetics/
│   │   └── DESIGN.md      # Design system & brand guidelines
│   └── */                 # Page references and design mockups
├── dataBase Tabels/       # Database schema documentation
├── docs/                   # Agent workflow and architecture documentation
├── scripts/                # Build-time utilities, including sitemap generation
├── phases/                # Project phase documentation
├── package.json           # Dependencies & scripts
├── vite.config.js         # Vite configuration
├── eslint.config.js       # ESLint configuration
├── vercel.json            # Vercel deployment config
└── .env.example           # Environment variables template
```

---

## 🎨 Brand Identity

**Brand Name:** Modern Italian Opulence

### Design Principles
1. **Luxury through Restraint** – Premium feel through spacing, typography, and material contrast
2. **Clarity Before Flourish** – Every enhancement must preserve usability and readability
3. **Shared Brand, Tuned Surfaces** – Storefront feels expressive; admin stays utilitarian
4. **Motion with Purpose** – Meaningful movement that supports emphasis without distraction
5. **Trust Through Consistency** – Unified visual language across all surfaces

### Visual System
- **Headings:** Playfair Display (elegant serif)
- **Body Text:** Inter (clean sans-serif)
- **Primary Accent:** Metallic Gold (`#735c00`, `#d4af37`)
- **Surfaces:** Soft beige with neutral tones
- **Spacing Base:** 8px grid
- **Desktop Container:** 1280px max-width

### Accessibility
- High contrast text for readability
- Respect for reduced-motion preferences
- Semantic HTML and ARIA labels
- Mobile-first responsive design

---

## 🗄️ Database

Melano uses **Supabase** (PostgreSQL-based backend) for:
- User accounts and authentication
- Product catalog with descriptions, pricing, and images
- Inventory and stock management
- Cart and wishlist persistence
- Order history and transactions
- Search analytics and product-availability requests with consent, rate limiting, lifecycle controls, and scheduled retention cleanup
- Analytics data for period-filtered admin performance views
- Realtime operational notifications for low-stock activity and new availability requests

Detailed schema documentation is available in the `dataBase Tabels/` directory.

---

## 🔐 Authentication

- **Google Sign-In** for customer registration and login
- **Session Management** via Supabase Auth
- **Protected Routes** for account, checkout, and admin areas
- **Role-based Access Control** (customer vs. admin)
- **Availability-request controls**: submissions require authentication and consent; the database normalizes Egyptian numbers, prevents duplicate open requests, limits submissions per phone number, and restricts request management to administrators

---

## 🧪 Testing

The project is set up with **Vitest** and **React Testing Library**. Add tests before committing significant changes:

```bash
npm run test
```

---

## 📋 Code Quality

**ESLint** enforces code standards for JavaScript/JSX files:

```bash
npm run lint
```

Key rules:
- React Compiler compatibility
- React Hooks best practices
- React Refresh optimization

---

## 🚀 Deployment

The app is deployed on **Vercel** with the configuration in `vercel.json`. Deployments are triggered automatically on pushes to the `main` branch.

To deploy manually:
```bash
npm run build
vercel
```

---

## 📚 Documentation

- **Brand & Design System**: See `Design/milano_luxury_cosmetics/DESIGN.md`
- **Agent Guidelines**: See `AGENTS.md`
- **Domain Glossary**: See `CONTEXT.md`
- **Architecture Decisions**: See `docs/adr/` when present
- **Product Requirements**: See `PRODUCT.md`
- **Search & Availability-Request Schema Notes**: See `dataBase Tabels/search_events.md`
- **Implementation Phases**: See `phases/README.md`
- **Page Flows**: See design mockups in `Design/*/`

---

## 🤝 Contributing

1. Create a feature branch from `main`
2. Make your changes following the design system and code standards
3. Run `npm run lint` to check code quality
4. Open a pull request with a clear description

---

## 📄 License

This project is currently unlicensed. Specify a license in `LICENSE` if publishing publicly.

---

## 📞 Contact & Support

For questions or issues, please open a GitHub issue or contact the project maintainer.

---

**Status:** Active development | **Created:** 2026 | **Version:** 0.0.0
