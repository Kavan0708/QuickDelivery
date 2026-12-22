# QuickDelivery

Responsive all-in-one delivery marketplace starter built with React, Vite, Express and MongoDB.

## Included
- Customer storefront: products from the API, search, cart, cash-on-delivery checkout, live order status
- **Admin panel** (`/admin`): stats, orders, partner assignment, delivery partner approval, products and stock, customers
- **Delivery panel** (`/delivery`): online/offline, assigned orders, status updates, directions, history, earnings
- **AI**: shopping assistant ("Ask AI" button) and an operations summary in the admin panel
- Express API with MongoDB and JWT role-based access
- **Seller panel** (`/seller`): own products, stock, orders and sales (admin approves new sellers)
- **Live location**: the customer sees the delivery partner on a map during a delivery (OpenStreetMap)
- Each browser tab keeps its own sign-in, so several accounts can be used at once

## Requirements
- Node.js 20 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Setup

### 1. Backend
Open a terminal in the project root:

```powershell
cd server
npm.cmd install
Copy-Item .env.example .env
```

Edit `server/.env`:
- `JWT_SECRET`: any long random text (the server will not start with the placeholder)
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: your admin login
- `ANTHROPIC_API_KEY`: optional, turns on real AI answers (from https://console.anthropic.com, paid per use). Without it the assistant does a basic keyword search.
- Keep the default MongoDB URI if MongoDB is running on your computer.

Create the admin account and sample products (run once):

```powershell
npm.cmd run seed
```

Start the API:

```powershell
npm.cmd run dev
```

API health check: `http://localhost:5000/api/health`

### 2. Frontend
Open a second VS Code terminal:

```powershell
cd client
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`.

## Try the whole flow
1. Sign in with your admin email. In **Delivery partners**, add a partner.
2. In another browser (or a private window), sign in as that partner and choose **Go online**.
3. In a third window, create a customer account and place an order.
4. As admin: **Orders** → Confirm → Start preparing → Mark ready → Assign to the partner.
5. As partner: Picked up → Start delivery → Mark delivered.

## Before going live
- Online payment, seller payouts and notifications are not built yet.
- Location works only on `localhost` or HTTPS, and only while the delivery partner's screen is open.
- The free OpenStreetMap tile server is meant for light use. Pick a paid map provider before heavy traffic.
- There is no password reset, and login has no rate limit.
- Use HTTPS. When the client is hosted apart from the API, set `VITE_API_URL` to the API address ending in `/api`.
- Never commit `.env`, API keys or customer information.
