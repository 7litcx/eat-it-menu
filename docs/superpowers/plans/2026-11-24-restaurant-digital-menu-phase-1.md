# Restaurant Digital Menu - Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Initialize the React + Vite project with Tailwind CSS, React Router, Supabase client, complete folder structure, and database migration SQL based on the project specification.

**Architecture:** Single Page Application (SPA) with React 18/19 and Vite, styled with Tailwind CSS supporting Arabic (RTL). State management handled via React Context and Hooks. Database and Realtime operations abstracted through Supabase service modules with strict RLS and SQL migrations.

**Tech Stack:** React, Vite, JavaScript, Tailwind CSS, Lucide React, React Router DOM, @supabase/supabase-js, React Hook Form, Zod.

**Spec:** `c:\Users\dell\Downloads\Restaurant_Digital_Menu_Requirements_v1.md`

## Global Constraints

- Tech stack: React, Vite, JavaScript, Tailwind CSS, React Router, Supabase.
- Directory structure: Must strictly conform to Section 8 of the specification.
- Arabic language & RTL direction as primary layout.
- Database schema: Exact tables, columns, constraints, and relationships as defined in Section 6.
- All prices and orders must be validated and calculated server-side in PostgreSQL.

## Tasks

### Task 1: Initialize Project & Install Dependencies
**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `.gitignore`, `postcss.config.js`, `tailwind.config.js`
- Test: Verify project builds with `npm run build`

- [ ] **Step 1:** Initialize git repository (`git init`).
- [ ] **Step 2:** Scaffold Vite React application in current directory.
- [ ] **Step 3:** Install dependencies: `react-router-dom`, `@supabase/supabase-js`, `lucide-react`, `react-hook-form`, `zod`, `@hookform/resolvers`, `clsx`, `tailwind-merge`.
- [ ] **Step 4:** Configure Tailwind CSS with RTL plugins/settings and custom color palette.
- [ ] **Step 5:** Verify build succeeds with `npm run build`.

### Task 2: Folder Structure & Baseline Layouts
**Files:**
- Create:
  - `src/assets/images/`, `src/assets/fonts/`
  - `src/components/common/` (Button, Modal, Input, Badge, LoadingSpinner)
  - `src/components/menu/` (CategoryList, ProductCard, ProductDetails, CartDrawer)
  - `src/components/dashboard/` (Sidebar, Header, OrderCard, StatsCard)
  - `src/pages/menu/` (MenuPage, ProductPage, CheckoutPage)
  - `src/pages/dashboard/` (DashboardPage, OrdersPage, ProductsPage, CategoriesPage, OptionsPage, ReportsPage, SettingsPage, StaffPage)
  - `src/pages/auth/` (LoginPage)
  - `src/layouts/MenuLayout.jsx`, `src/layouts/DashboardLayout.jsx`
  - `src/routes/AppRoutes.jsx`
  - `src/services/supabase.js`, `src/services/orders.service.js`, `src/services/products.service.js`, `src/services/categories.service.js`
  - `src/contexts/CartContext.jsx`, `src/contexts/AuthContext.jsx`

- [ ] **Step 1:** Create all required directories according to Section 8.
- [ ] **Step 2:** Setup router in `src/routes/AppRoutes.jsx` matching the routes specified in Section 9.
- [ ] **Step 3:** Setup base `MenuLayout.jsx` (RTL, header with restaurant branding, cart trigger) and `DashboardLayout.jsx` (sidebar navigation, topbar).
- [ ] **Step 4:** Setup `src/services/supabase.js` and `.env.example` / `.env`.

### Task 3: Database Migrations & Seed Data
**Files:**
- Create: `supabase/migrations/20261124000000_initial_schema.sql`
- Create: `supabase/seed.sql`

- [ ] **Step 1:** Write the comprehensive SQL migration containing all 10 tables (`restaurants`, `profiles`, `categories`, `products`, `option_groups`, `option_values`, `product_option_groups`, `orders`, `order_items`, `order_item_options`), ENUMs, RLS policies, trigger functions, and atomic order creation RPC `create_order_with_items`.
- [ ] **Step 2:** Write `supabase/seed.sql` with sample restaurant data, categories, products with options, and admin/cashier profile stubs.
- [ ] **Step 3:** Review and validate SQL syntax.
