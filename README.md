# QuickBite — Food Delivery, Tiffins & Groceries Platform

An enterprise-grade full-stack, multi-vendor hyperlocal delivery platform built with **Java 21/25, Spring Boot 3.4.3, Spring WebSockets + STOMP, Hibernate/JPA, React 19, Tailwind CSS, and Leaflet Maps**.

---

## 🌟 Key Features

1. **Multi-Vendor Ecosystem**:
   - 🍛 **Hotels & Restaurants**: Hyderabadi Dum Biryani, Mutton Biryani, Awadhi Biryani, Butter Chicken, Dal Makhani, Tandoori Kebabs, Breads, and Desserts.
   - 🍱 **Tiffin Centers & Recurring Passes**: Ghee Podi Idli, Medu Vada, Mysore Masala Dosa, Poori Masala, Pongal, Poha, Filter Coffee, and 5 pre-activated daily meal subscription passes with vacation pause/resume freeze.
   - 🛒 **Grocery & Home Essentials**: Farm fresh milk, butter, curd, paneer, eggs, Aashirvaad Atta, Daawat Basmati Rice, Dals, Sunflower Oil, Pure Cow Ghee, Fresh Veggies & Fruits, Vim Dishwash, Surf Excel Detergent, Dettol Handwash, Lizol Floor Cleaner, and Colgate Toothpaste with live inventory decrementing.

2. **Real-Time WebSockets & STOMP Protocol**:
   - Embedded Spring STOMP Message Broker broadcasting order updates without polling.
   - Native, dependency-free STOMP 1.2 client in standard JavaScript with auto-reconnect and heartbeat negotiation.

3. **Live Proximity Courier Dispatch Engine**:
   - Automated Haversine distance search matches nearby couriers.
   - Interactive **30-Second Countdown Acceptance Modal** with Web Audio API chime.
   - Declining or timing out auto-cascades to the next nearest partner.

4. **Live GPS Streaming & Interactive Leaflet Radar Map**:
   - Real-time courier coordinate streaming over `/app/location.update` to `/topic/tracking/{orderId}`.
   - Moving courier marker with pulsing radar ring, dynamic route polyline, and distance-based road ETA calculations.

5. **Secure 4-Digit Delivery Handshake OTP**:
   - Automatically generated OTP displayed on customer live tracker.
   - Courier enters OTP on delivery to verify and close order.

6. **Role Dashboards & 1-Click Demo Bar**:
   - **Customer Portal**: Store discovery, cart drawer, checkout, live order tracker, tiffin passes hub.
   - **Vendor Dashboard**: Kitchen order queue with audio bell chime, sequential status updates (`Preparing` ➔ `Ready for Pickup`), catalog and grocery stock editor.
   - **Delivery Partner Dashboard**: Nearby dispatch feed, 30-second acceptance modal, GPS broadcast controls, and OTP handshake verification.

---

## 🔑 Pre-Seeded Demo Accounts (1-Click Switcher in Web UI)

| Role | Email | Password | Pre-seeded Permissions |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@demo.com` | `password123` | Browsing, ordering, all 5 active tiffin passes |
| **Vendor** | `vendor@demo.com` | `password123` | Store manager (Spice Symphony, Annapurna, FreshMart) |
| **Delivery Courier** | `delivery@demo.com` | `password123` | Courier terminal, accept dispatch offers & deliver |
| **Administrator** | `admin@demo.com` | `password123` | Full administrative control |

*(Switch between any account with a single click using the top demo bar in the web app!)*

---

## 🚀 Running the Project

### Prerequisites
- Java 21 or 25
- Node.js (v18+)

### 1. Spring Boot Backend
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
- Backend runs on `http://localhost:8080`.
- H2 Web Console: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:file:./data/deliverydb`, User: `sa`, Password: `password`).

### 2. React Vite Frontend
```powershell
cd frontend
npm install
npm run dev
```
- Frontend runs on `http://localhost:5173` with automatic API and WebSocket proxy to backend port 8080.

---

## 📡 REST & WebSocket Architecture Summary

### WebSockets (`/ws`)
- `/topic/orders/{orderId}` - Live order status transitions
- `/topic/vendor/{storeId}` - Instant kitchen incoming orders
- `/topic/delivery/requests/{partnerId}` - Targeted proximity dispatch pings
- `/topic/tracking/{orderId}` - Real-time courier GPS coordinates
- `/app/location.update` - Incoming courier telemetry stream

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Create new customer, vendor, or delivery account
- `POST /api/auth/login` - Authenticate and retrieve JWT token
- `GET /api/auth/me` - Get logged-in user profile

### Store & Catalog Discovery (`/api/stores`)
- `GET /api/stores` - List stores (optional `?type=RESTAURANT|TIFFIN|GROCERY&query=...`)
- `GET /api/stores/nearby` - Geospatial query `?lat=12.97&lng=77.59&radiusKm=10`
- `GET /api/stores/{id}` - Store details
- `GET /api/stores/{id}/items` - Item catalog
- `GET /api/stores/{id}/plans` - Tiffin subscription plans

### Orders & Checkout (`/api/orders`)
- `POST /api/orders` - Place new order (single-store validated)
- `GET /api/orders/my` - Customer's past orders
- `GET /api/orders/number/{orderNumber}` - Order status tracking

### Tiffin Subscription Engine (`/api/subscriptions`)
- `GET /api/subscriptions/plans` - Browse available meal plans
- `POST /api/subscriptions/subscribe` - Purchase meal pass
- `POST /api/subscriptions/activate-all` - 1-click bulk pass activation
- `GET /api/subscriptions/my` - View all customer passes & remaining meals
- `POST /api/subscriptions/{id}/redeem` - Redeem daily meal
- `POST /api/subscriptions/{id}/toggle-pause` - Vacation pause/resume with validity extension

### Delivery Courier Operations (`/api/delivery`)
- `GET /api/delivery/available` - Orders ready for courier pickup
- `GET /api/delivery/my` - Assigned active deliveries
- `POST /api/delivery/orders/{id}/accept` - Accept incoming dispatch offer
- `POST /api/delivery/orders/{id}/reject` - Decline offer (cascades to next partner)
- `POST /api/delivery/orders/{id}/verify-delivery` - Handshake verification using 4-digit OTP
- `PATCH /api/delivery/orders/{id}/location` - Courier GPS coordinate updates
