# PharmaConnect – Pharmacy Distributor Demo

A two-role demo application (Admin + Customer) using React, TypeScript, Tailwind CSS and JSON Server.

## Requirements
- Node.js 18+
- npm

## Run locally

Terminal 1 – install dependencies and start the API:
```bash
npm install
npm run server
```

Terminal 2 – start the frontend:
```bash
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Deploy on Render

Create a Render Web Service with these commands:

```bash
npm ci --include=dev && npm run build
npm start
```

The start command serves the production build on `0.0.0.0` using Render's `PORT`
environment variable (with port `10000` as a fallback).

## Demo credentials
- Admin: `admin@pharma.demo` / `admin123`
- Customer: `customer@pharma.demo` / `customer123`

## Routes
- `/login`
- `/admin` – admin dashboard
- `/admin/products` – create, edit and delete products
- `/admin/notifications` – batches expiring within 90 days and low-stock products
- `/admin/orders` – view orders and update order status
- `/catalogue` – customer catalogue, search and filters
- `/product/:id` – full product and batch details
- `/cart` – cart and checkout
- `/my-orders` – customer's order history
- Landing-page contact enquiries are saved in the `contacts` collection in `db.json`.

## Demo behaviour and limitations
- `db.json` is the JSON Server database. Reset it from the original project copy to clear demo orders/changes.
- Login is intentionally demo-only: passwords are stored as plain text and role checks happen in the frontend. Never use this authentication design in production.
- Cart is held in browser memory and is cleared on logout/refresh. Orders persist in JSON Server.
- Admin product editor is a compact demo form. It updates the first batch for an edited product; production inventory should have separate batch CRUD and stock movement records.
- The checkout creates an order. This starter does not reserve/decrement stock automatically; implement atomic batch allocation and stock movements before production use.
- Catalogue photographs are representative stock photos, not images of the specific branded products. Product-specific demo illustrations are used if a photo cannot load; replace both with verified, licensed product images before launch.
- Prescription-required items are flagged for the customer and require real verification in a production pharmacy workflow.
- Expiry notifications use a rolling 90-day window and low-stock compares total batch quantity with the product reorder level.

## Revised demo navigation

- `/` is the public landing page. Visitors can browse the hero, 14 category tiles, catalogue, search and filters without signing in.
- Product details are public at `/product/:id`.
- Add-to-cart sends signed-out visitors to `/login`; after successful customer login, the selected product is added and the customer is sent to `/cart`.
- `/catalogue` shows the same full catalogue experience for signed-in customers.
- `/admin` contains analytics, recent order information, and the product add/edit/delete workspace with batch records displayed below each medicine.
- Admin navigation includes Orders and Notifications, with a notification count based on near-expiry batches and low-stock products.

The project is a JSON Server demo. Credentials, stock updates and authentication are not production-secure; do not use it for real medicine sales or actual patient/customer data.
