# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
ShopZone is a full-stack e-commerce web application built with Java Servlets, vanilla HTML/CSS/JS frontend, and MySQL database. It supports three user roles: Customer, Admin, and Super Admin.

## Tech Stack
- **Backend**: Java 11, Servlets 4.0, JSP (minimal), Gson for JSON
- **Frontend**: HTML5, CSS3 (custom, no framework), Vanilla JavaScript (ES6+)
- **Database**: MySQL 8.0
- **Build**: Maven 3.x
- **Server**: Apache Tomcat 9.x
- **Auth**: BCrypt password hashing, session-based authentication

## Build & Run Commands
```bash
# Build the WAR file
mvn clean package

# Build skipping any tests
mvn clean package -DskipTests

# Deploy: copy target/shopzone.war to $TOMCAT_HOME/webapps/
cp target/shopzone.war $CATALINA_HOME/webapps/

# Import database schema
mysql -u root -p < database/schema.sql

# Start Tomcat
$CATALINA_HOME/bin/startup.sh

# Access site at: http://localhost:8080/shopzone
```

## Architecture

### Backend (MVC + DAO Pattern)
- **Models** (`src/main/java/com/ecommerce/model/`): POJOs — User, Product, Category, CartItem, Order, OrderItem, Review, Coupon, Setting
- **DAOs** (`src/main/java/com/ecommerce/dao/`): Database access layer. Each DAO manages one table. All use PreparedStatement and try-with-resources.
  - `DBConnection.java` — static connection factory. DB credentials configured here (also in `src/main/java/com/ecommerce/util/DBConnection.java` which reads from `db.properties`).
- **Servlets** (`src/main/java/com/ecommerce/servlet/`): REST-like controllers organized by domain (auth/)
- **Filters** (`src/main/java/com/ecommerce/filter/`): AuthFilter, AdminFilter, SuperAdminFilter for role-based access. CorsFilter for CORS headers.
- **Utils** (`src/main/java/com/ecommerce/util/`): PasswordUtil (BCrypt), JsonUtil (custom JSON serialization), SlugUtil

### Frontend
- `src/main/webapp/index.html` — Homepage
- `src/main/webapp/pages/` — HTML pages organized by feature (auth/, shop/, cart/, user/, admin/, superadmin/)
- `src/main/webapp/css/` — style.css (main), admin.css (admin panel), responsive.css
- `src/main/webapp/js/` — api.js (fetch wrapper), app.js (main), auth.js, cart.js, shop.js, admin.js, user.js

### API Convention
All backend endpoints are under `/api/`. Servlets use @WebServlet annotations. Request/response bodies are JSON. Auth state is stored in HttpSession with attribute "user" (User object) and "cartCount" (int).

### Role System
- **CUSTOMER**: Browse, cart, orders, reviews, wishlist, profile
- **ADMIN**: All customer features + manage products, categories, orders, reviews
- **SUPERADMIN**: All admin features + manage admins, site settings

### Database
- Schema in `database/schema.sql` — includes table creation, indexes, and seed data
- DB name: `shopverse` (configured in schema.sql)
- Default superadmin: admin@shopverse.com / admin123
- Configure credentials in `DBConnection.java` (dao version: root/root on localhost:3306; util version reads db.properties)

## Key Patterns
- All database queries use PreparedStatement (never string concatenation)
- Session-based auth: login stores User in session, filters check before protected endpoints
- Frontend is a SPA-like experience: HTML pages load, JS fetches data from API and renders dynamically
- Prices stored as DECIMAL(10,2), displayed with ₹ symbol
- Product/category slugs used for SEO-friendly URLs
- JsonUtil is a custom hand-rolled JSON serializer (no Gson dependency for response building)
- Two DBConnection classes exist: one in dao package (simple), one in util package (reads db.properties)
