# FlowChain SCM

Production-ready Supply Chain Management web application built for Netlify with a JAMstack architecture.

## Stack

- Frontend: React + Vite + TypeScript
- Styling: Tailwind CSS
- State: Zustand
- Backend: Netlify Functions
- Database and Auth: Supabase
- Charts: Recharts
- Deployment: Netlify

## Features

- Role-based authentication for `admin`, `supplier`, and `warehouse_manager`
- Product catalog with SKU, category, supplier assignment, pricing, and reorder thresholds
- Warehouse-level inventory tracking with low-stock alerts
- Purchase order management with supplier assignment and status transitions
- Shipment tracking with timeline events
- Dashboard with KPI cards and charts
- Audit logging for create, update, and delete actions
- CSV export for inventory
- Lightweight near-real-time updates via polling

## Folder Structure

```text
.
|-- netlify.toml
|-- package.json
|-- supabase/
|   `-- schema.sql
|-- netlify/
|   `-- functions/
|       |-- _shared/
|       |   |-- audit.ts
|       |   |-- auth.ts
|       |   |-- db.ts
|       |   |-- env.ts
|       |   `-- http.ts
|       |-- audit-logs.ts
|       |-- auth.ts
|       |-- dashboard.ts
|       |-- inventory.ts
|       |-- orders.ts
|       |-- products.ts
|       |-- reference-data.ts
|       `-- shipments.ts
|-- src/
|   |-- app/
|   |   `-- App.tsx
|   |-- components/
|   |   |-- layout/
|   |   `-- ui/
|   |-- hooks/
|   |-- lib/
|   |-- pages/
|   |-- services/
|   |-- store/
|   |-- types/
|   |-- utils/
|   |-- index.css
|   |-- main.tsx
|   `-- vite-env.d.ts
`-- .env.example
```

## API Endpoints

- `POST /api/auth` for `login`, `signup`, and `refresh`
- `GET /api/auth` for the authenticated profile
- `GET|POST|PUT|DELETE /api/products`
- `GET|POST|PUT /api/inventory`
- `GET|POST|PUT /api/orders`
- `GET|POST|PUT /api/shipments`
- `GET /api/dashboard`
- `GET /api/audit-logs`
- `GET /api/reference-data`

## Database Design

The Supabase schema in [supabase/schema.sql](/C:/Users/kanak/OneDrive/Documents/New%20project/supabase/schema.sql) creates:

- `user_profiles`
- `warehouses`
- `products`
- `inventory`
- `orders`
- `shipments`
- `audit_logs`
- `inventory_summary` view
- `dashboard_kpis` view

## Environment Variables

Copy `.env.example` into `.env` for local development.

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

## Local Development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Apply the SQL schema in Supabase SQL Editor using [schema.sql](/C:/Users/kanak/OneDrive/Documents/New%20project/supabase/schema.sql).

3. Add your environment variables locally.

4. Start the app:

   ```bash
   npm run dev
   ```

5. For local Netlify function routing, use:

   ```bash
   netlify dev
   ```

## Netlify Deployment

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Create a new site in Netlify from that repository.
3. Set the build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Add the environment variables in Netlify Site Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Deploy the site.

## Notes

- Netlify redirects in [netlify.toml](/C:/Users/kanak/OneDrive/Documents/New%20project/netlify.toml) route `/api/*` to Netlify Functions and preserve SPA routing.
- Polling every 30 seconds is used as a Netlify-friendly alternative to long-lived websocket infrastructure.
- Audit logging is written on create, update, and delete operations.
- Inventory CSV export is available from the inventory screen.

## Verification Status

- TypeScript compile check: passed with `npx tsc --noEmit`
- Vite production build: blocked in this sandbox by a local `spawn EPERM` restriction when `esbuild` tries to launch, which is an environment limitation rather than an application type error
