# 🏢 HRMS — Enterprise Employee Management System

A **production-quality, full-stack HR Management System** built with Java Spring Boot 3 + React 19 + PostgreSQL. Designed as a real enterprise application with clean architecture, JWT security, role-based access control, and a modern SaaS-grade UI.

---

## 🛠 Tech Stack

| Layer       | Technology                                                           |
|-------------|----------------------------------------------------------------------|
| **Frontend**| React 18 · TypeScript · Vite 5 · Tailwind CSS v3 · Recharts · TanStack Query |
| **Backend** | Java 21 · Spring Boot 3 · Spring Security · Spring Data JPA · Hibernate |
| **Database**| PostgreSQL 15                                                        |
| **Security**| JWT Authentication · BCrypt · Role-Based Access Control              |
| **Docs**    | Swagger / OpenAPI 3                                                  |
| **Deploy**  | Docker · Docker Compose · Nginx                                      |

---

## 📁 Project Structure

```
Employee Management System/
├── backend/                    # Spring Boot 3 API
│   ├── src/main/java/com/hrms/
│   │   ├── config/             # Security, Swagger config
│   │   ├── controller/         # REST controllers
│   │   ├── dto/                # Request/Response DTOs
│   │   ├── entity/             # JPA entities
│   │   ├── exception/          # Global exception handling
│   │   ├── repository/         # Spring Data JPA repositories
│   │   ├── security/           # JWT filter, UserDetails
│   │   └── service/            # Business logic
│   ├── src/main/resources/
│   │   ├── db/schema.sql       # Database schema DDL
│   │   ├── db/seed.sql         # Demo data (20 employees, 8 depts)
│   │   └── application.properties
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/                   # React 18 + TypeScript SPA
│   ├── src/
│   │   ├── api/                # Axios + all API services
│   │   ├── components/         # Layout, shared, charts
│   │   ├── contexts/           # Auth, Theme contexts
│   │   ├── pages/              # All page components
│   │   ├── routes/             # Router + protected routes
│   │   ├── types/              # TypeScript interfaces
│   │   └── utils/              # Formatters, helpers
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
└── docker-compose.yml          # Full stack deployment
```

---

## 🚀 Quick Start

### Option 1 — Docker Compose (Recommended)

```bash
# Clone and start everything
git clone <repo-url>
cd "Employee Management System"

# Copy env file
cp backend/.env.example .env

# Start all services (PostgreSQL + Backend + Frontend)
docker-compose up -d

# View logs
docker-compose logs -f
```

Services:
- 🌐 **Frontend**: http://localhost
- 🔧 **API**: http://localhost:8080/api
- 📖 **Swagger**: http://localhost:8080/api/swagger-ui.html

---

### Option 2 — Local Development

#### Prerequisites
- Java 21+
- Maven 3.9+
- Node.js 20+
- PostgreSQL 15+

#### Backend

```bash
cd backend

# Create .env file (or export variables)
cp .env.example .env
# Edit .env with your DB credentials and JWT secret

# Run with Maven
mvn spring-boot:run

# Or build and run JAR
mvn clean package -DskipTests
java -jar target/hrms-*.jar
```

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (with hot reload + API proxy)
npm run dev

# Build for production
npm run build
```

---

## 🗄 Database Setup

```sql
-- Create database
CREATE DATABASE hrms_db;

-- Run schema
psql -U postgres -d hrms_db -f backend/src/main/resources/db/schema.sql

-- Load demo data
psql -U postgres -d hrms_db -f backend/src/main/resources/db/seed.sql
```

> When using Docker Compose, the schema and seed SQL are automatically executed on first startup.

---

## 👥 Demo Credentials

| Role          | Email                      | Password    |
|---------------|----------------------------|-------------|
| Super Admin   | superadmin@hrms.com        | Admin@123   |
| Admin         | admin@hrms.com             | Admin@123   |
| HR Manager    | hr@hrms.com                | Admin@123   |
| Manager       | manager@hrms.com           | Admin@123   |
| Employee      | employee@hrms.com          | Admin@123   |

---

## 🔐 Role-Based Access Control

| Feature              | Super Admin | Admin | HR Manager | Manager | Employee |
|----------------------|:-----------:|:-----:|:----------:|:-------:|:--------:|
| View all employees   | ✅          | ✅    | ✅         | ✅      | ❌       |
| Create/edit employee | ✅          | ✅    | ✅         | ❌      | ❌       |
| Delete employee      | ✅          | ✅    | ❌         | ❌      | ❌       |
| Manage departments   | ✅          | ✅    | ❌         | ❌      | ❌       |
| Approve leaves       | ✅          | ✅    | ✅         | ✅      | ❌       |
| View own profile     | ✅          | ✅    | ✅         | ✅      | ✅       |
| View dashboard       | ✅          | ✅    | ✅         | ✅      | ❌       |

---

## 🌐 API Reference

Base URL: `http://localhost:8080/api`

### Authentication
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | `/auth/login`               | Login with credentials   |
| POST   | `/auth/refresh-token`       | Refresh JWT token        |
| POST   | `/auth/logout`              | Logout (invalidate token)|
| POST   | `/auth/forgot-password`     | Request password reset   |
| POST   | `/auth/reset-password`      | Reset with token         |

### Employees
| Method | Endpoint                          | Description                      |
|--------|-----------------------------------|----------------------------------|
| GET    | `/employees`                      | List with pagination & filters   |
| POST   | `/employees`                      | Create employee                  |
| GET    | `/employees/{id}`                 | Get employee by ID               |
| PUT    | `/employees/{id}`                 | Update employee                  |
| PATCH  | `/employees/{id}/status`          | Update status                    |
| DELETE | `/employees/{id}`                 | Delete employee                  |
| POST   | `/employees/{id}/profile-picture` | Upload profile picture           |
| GET    | `/employees/search?q=`            | Real-time search                 |

### Attendance
| Method | Endpoint                     | Description                |
|--------|------------------------------|----------------------------|
| GET    | `/attendance`                | List with date/dept filters|
| POST   | `/attendance/clock-in`       | Clock in                   |
| POST   | `/attendance/clock-out`      | Clock out                  |
| POST   | `/attendance/bulk-mark`      | Bulk mark attendance       |
| GET    | `/attendance/today/stats`    | Today's summary stats      |
| GET    | `/attendance/employee/{id}`  | Employee attendance history|

### Leave Management
| Method | Endpoint                        | Description           |
|--------|---------------------------------|-----------------------|
| GET    | `/leaves`                       | List with filters     |
| POST   | `/leaves`                       | Apply for leave       |
| PUT    | `/leaves/{id}/approve`          | Approve leave         |
| PUT    | `/leaves/{id}/reject`           | Reject with reason    |
| GET    | `/leaves/balance/{employeeId}`  | Leave balance         |
| GET    | `/leaves/types`                 | Available leave types |

### Other
- `GET /dashboard/stats` — KPIs
- `GET /dashboard/attendance-trend` — 30-day trend chart
- `GET /departments` — All departments
- `GET /notifications` — User notifications
- `GET /search?q=` — Global search

📖 **Full interactive docs**: http://localhost:8080/api/swagger-ui.html

---

## ✨ Features

- 🔐 **JWT Authentication** with refresh tokens and auto-renewal
- 👥 **Employee Management** — Full CRUD, search, filters, profile pictures
- 🏢 **Department Management** — With head assignment and employee count
- ⏰ **Attendance Tracking** — Clock in/out, late detection, bulk marking
- 📅 **Leave Management** — Apply, approve, reject, balance tracking
- 📊 **Dashboard** — KPI cards, attendance trends, department charts
- 🔔 **Notifications** — Real-time in-app notifications
- 🌙 **Dark / Light Mode** — System preference + manual toggle
- 📱 **Responsive Design** — Works on desktop, tablet, mobile
- 🔍 **Global Search** — Across employees and departments (Ctrl+K)
- 📑 **Swagger UI** — Complete interactive API documentation
- 🐳 **Docker Ready** — One command to start everything

---

## 🏗 Architecture

```
┌──────────────────────────────────────────────────────┐
│                  React Frontend (Nginx)               │
│     React Router · TanStack Query · Tailwind CSS     │
└──────────────────┬───────────────────────────────────┘
                   │ HTTP / REST (JWT Bearer)
┌──────────────────▼───────────────────────────────────┐
│               Spring Boot 3 API                       │
│  Controller → Service → Repository → Entity          │
│  Spring Security · JWT · BCrypt · OpenAPI            │
└──────────────────┬───────────────────────────────────┘
                   │ JPA / JDBC
┌──────────────────▼───────────────────────────────────┐
│               PostgreSQL 15                           │
│        Schema · Indexes · Constraints                 │
└──────────────────────────────────────────────────────┘
```

---

## 🧪 Testing

```bash
# Backend unit tests
cd backend && mvn test

# Type check frontend
cd frontend && npm run type-check
```

**Postman Collection**: `docs/HRMS.postman_collection.json`

---

## 📝 Environment Variables

| Variable               | Default                  | Description              |
|------------------------|--------------------------|--------------------------|
| `DB_URL`               | jdbc:postgresql://...    | PostgreSQL JDBC URL      |
| `DB_USERNAME`          | postgres                 | DB username              |
| `DB_PASSWORD`          | —                        | DB password              |
| `JWT_SECRET`           | —                        | 64-char hex secret       |
| `JWT_EXPIRATION`       | 86400000                 | Access token TTL (ms)    |
| `JWT_REFRESH_EXPIRATION`| 604800000               | Refresh token TTL (ms)   |
| `UPLOAD_DIR`           | uploads                  | File upload directory    |

---

## 📄 License

MIT License — Free to use for personal and commercial projects.
