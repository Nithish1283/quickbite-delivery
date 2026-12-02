# QuickBite — Full-Stack Food Delivery, Tiffins, Groceries & Real-Time GPS Platform

An enterprise-grade full-stack, multi-vendor hyperlocal delivery platform inspired by **FoodFrenzy (`Anurag9572/Food-Delivery-App`)** and upgraded with **Java 21/25, Spring Boot 3.4.3, Spring MVC (`@RestControllerAdvice`), Spring Data JPA, Hibernate ORM 6.6, MySQL 8, SQL Analytics, Spring WebSockets + STOMP, Spring Security (JWT), Spring Boot Actuator, React 19, Tailwind CSS, and Leaflet Live Maps**.

---

## 🌟 Key Features

1. **MySQL 8, Hibernate ORM & SQL Analytics**:
   - Primary **MySQL 8** database (`quickbite_delivery`) with HikariCP pooling, Hibernate `MySQLDialect`, JDBC batching, and live `SessionFactory` runtime statistics.
   - Reference DDL and Native SQL scripts in [`backend/src/main/resources/sql/`](backend/src/main/resources/sql/schema-mysql.sql).
   - Native SQL Haversine proximity queries, `GROUP BY` revenue/top-selling aggregations, and JPA `@NamedQuery` support in `HibernateAnalyticsRepository`.
   - Optional zero-config embedded H2 fallback profile (`-Dspring-boot.run.profiles=h2`).

2. **Real-Time Live Mapping & GPS Breadcrumb Radar (`/live-map`)**:
   - Full-screen interactive **Leaflet** radar plotting all stores, moving couriers, and live routes over STOMP WebSockets (`/topic/tracking/all`, `/topic/tracking/{orderId}`).
   - Click-to-pin delivery location or real device GPS streaming (`navigator.geolocation.watchPosition`).
   - Persists courier GPS breadcrumb trails into MySQL `courier_locations` via Hibernate ORM.

3. **Admin Control Center (`/admin`)**:
   - Unified management dashboard for **Users**, **Stores**, **Products/Items**, and **Orders**, plus live MySQL & Hibernate telemetry metrics (`/api/admin/overview`).

4. **Multi-Vendor Ecosystem**:
   - 🍛 **Hotels & Restaurants**: Hyderabadi Dum Biryani, Royal Mutton Dum Biryani, Lucknowi Awadhi Biryani, Afgani Chicken, Matka Chicken Handi, Butter Chicken, Kadai Paneer, Paneer Do Pyaza, Chola Bhatura, Honey Chilli Potato, Chowmein, and Desserts.
   - 🍱 **Tiffin Centers & Recurring Passes**: Ghee Podi Idli, Medu Vada, Mysore Masala Dosa, Poori Masala, Pongal, Poha, Filter Coffee, and 5 pre-activated daily meal subscription passes with vacation pause/resume freeze.
   - 🛒 **Grocery & Home Essentials**: Farm fresh milk, butter, curd, paneer, eggs, Atta, Basmati Rice, Dals, Sunflower Oil, Pure Cow Ghee, Fresh Veggies & Fruits, Vim Dishwash, Surf Excel Detergent, Dettol Handwash, Lizol Floor Cleaner, and Colgate Toothpaste with live stock tracking.

5. **Live Dispatch & Secure 4-Digit Delivery OTP**:
   - Automated proximity courier dispatch with a 30-second countdown acceptance modal and reject cascade.
   - Secure 4-digit Delivery Handshake OTP verified by the courier upon doorstep drop-off.

---

## 🔑 Pre-Seeded Demo Accounts (1-Click Switcher in Web UI)

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@demo.com` | `password123` | Browse, order, live GPS map, 5 active tiffin passes |
| **Vendor** | `vendor@demo.com` | `password123` | Store manager, kitchen order queue, catalog & stock CRUD |
| **Delivery Courier** | `delivery@demo.com` | `password123` | Dispatch offers, live GPS streaming, OTP delivery completion |
| **Administrator** | `admin@demo.com` | `password123` | Full platform CRUD, SQL & Hibernate telemetry dashboard |

---

## 🚀 Running the Project

### Prerequisites
- Java 21+
- MySQL 8.0+ (or use the H2 profile)
- Node.js 18+

### 1. Spring Boot Backend (MySQL 8)
```powershell
cd backend
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
.\mvnw.cmd spring-boot:run
```
- Backend runs on `http://localhost:8080`.
- Health Actuator: `http://localhost:8080/actuator/health`
- Embedded H2 fallback (no MySQL required):
  ```powershell
  .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=h2"
  ```

### 2. React Vite Frontend
```powershell
cd frontend
npm install
npm run dev
```
- Frontend runs on `http://localhost:5173` with automatic API & WebSocket proxy to `:8080`.
