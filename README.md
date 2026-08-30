# E-Commerce Backend REST API

A production-ready, highly scalable, and secure E-Commerce Backend REST API built with **Node.js**, **Express.js**, **PostgreSQL**, **Redis**, and **BullMQ**. Is project ko modern architecture patterns ko dhyan me rakh kar banaya gaya hai jisme enterprise-grade security, multi-layer caching, asynchronous background job processing, aur real-time WebSocket communication integrated hai.

---

## 🚀 Key Features & Capabilities

* **Authentication & Role-Based Access Control (RBAC):**
  * Secure user authentication using **JWT** (Access & Refresh tokens).
  * Password hashing via **bcrypt**.
  * Dynamic role middleware (`admin`, `user`) for granular endpoint authorization.

* **Product & Inventory Management:**
  * Full CRUD functionality for products and categories.
  * Real-time stock tracking and inventory updates.
  * Advanced filtering, sorting, and pagination.

* **Cart & Order Processing:**
  * Multi-item shopping cart management.
  * Promo code & discount coupon validation engine.
  * Database transaction management for order placement.

* **Background Queues & Async Processing:**
  * Asynchronous task processing using **BullMQ** & **Redis**.
  * Offloaded heavy operations such as order confirmation emails and transactional notifications.

* **Real-time Engine:**
  * Event-driven communication using **Socket.io** for real-time notifications (order state updates, inventory alerts).

* **Caching Strategy:**
  * High-performance caching layer powered by **Redis** (`ioredis`) to eliminate database bottlenecks and reduce latency.

* **Enterprise Security & Protection:**
  * HTTP headers security via **Helmet**.
  * Request rate-limiting powered by Redis (`express-rate-limit` + `rate-limit-redis`).
  * Cross-Origin Resource Sharing (**CORS**) configuration.
  * Input sanitization and XSS protection (`xss-clean`).

* **Logging & Observability:**
  * Multi-transport logging using **Winston** (`combined.log`, `error.log`).
  * Request logging using **Morgan**.

---

## 🛠️ Tech Stack & Dependencies

| Category | Technologies |
| :--- | :--- |
| **Runtime & Framework** | Node.js, Express.js (v5) |
| **Databases** | PostgreSQL (`pg`), Redis (`ioredis`) |
| **Queue & Messaging** | BullMQ |
| **Real-time Protocol** | Socket.io |
| **Security & Auth** | JSONWebToken, Bcrypt, Helmet, Express-Rate-Limit, Rate-Limit-Redis, CORS, XSS-Clean |
| **Validation & Helpers**| Joi, Cookie-Parser, Compression, Dotenv |
| **Logging & Mail** | Winston, Morgan, Nodemailer |
| **Process Manager** | PM2 |

---

## 📁 Detailed Directory Structure

```text
ecommerce-backend/
├── logs/                      # Application log files
│   ├── combined.log
│   └── error.log
├── src/
│   ├── config/                # Database, Redis & Socket connections
│   │   ├── db.js
│   │   ├── redis.js
│   │   └── socket.js
│   ├── controllers/           # HTTP Request Handlers
│   │   ├── adminAnalyticsController.js
│   │   ├── adminController.js
│   │   ├── analyticsController.js
│   │   ├── authController.js
│   │   ├── cartController.js
│   │   ├── couponController.js
│   │   ├── orderController.js
│   │   ├── paymentController.js
│   │   ├── productAnalyticsController.js
│   │   ├── productController.js
│   │   └── userController.js
│   ├── database/              # SQL Migrations and Indexes
│   │   └── indexes.sql
│   ├── middleware/            # Custom Middlewares
│   │   ├── adminMiddleware.js
│   │   ├── asyncHandler.js
│   │   ├── authMiddleware.js
│   │   ├── errorHandler.js
│   │   ├── errorMiddleware.js
│   │   ├── notFound.js
│   │   ├── rateLimiter.js
│   │   ├── requestLogger.js
│   │   ├── roleMiddleware.js
│   │   ├── security.js
│   │   ├── uploadMiddleware.js
│   │   └── validate.js
│   ├── queues/                # BullMQ Background Workers
│   │   ├── connection.js
│   │   ├── emailQueue.js
│   │   └── orderQueue.js
│   ├── routes/                # Route Definitions
│   │   ├── adminAnalyticsRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── analyticsRoutes.js
│   │   ├── authRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── couponRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── productAnalyticsRoutes.js
│   │   ├── productRoutes.js
│   │   └── userRoutes.js
│   ├── services/              # Business Logic & DB Services
│   │   ├── analyticsService.js
│   │   ├── cacheService.js
│   │   ├── emailService.js
│   │   ├── eventPublisher.js
│   │   ├── orderService.js
│   │   ├── productService.js
│   │   └── socketService.js
│   ├── utils/                 # Utility Functions
│   │   ├── AppError.js
│   │   ├── asyncHandler.js
│   │   ├── cache.js
│   │   ├── cacheKeys.js
│   │   ├── cacheManager.js
│   │   ├── jwt.js
│   │   ├── logger.js
│   │   ├── mailer.js
│   │   └── response.js
│   ├── validations/           # Data Schema Validations (Joi)
│   │   ├── orderValidation.js
│   │   └── validators/
│   ├── workers/               # Queue Processors
│   ├── app.js                 # Express Application Setup
│   └── server.js              # HTTP & WebSocket Bootstrapper
├── .env                       # Environment Variables Configuration
├── .gitignore
├── DEPLOYMENT_CHECKLIST.md    # Production Deployment Manual
├── ecosystem.config.js        # PM2 Process Manager Configuration
├── package.json
└── README.md