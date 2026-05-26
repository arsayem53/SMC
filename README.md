# Supply Chain Management (SMC) System

> **Academic Project Disclaimer:** This is a university Database Management System course project built within less than 20 hours with significant constraints. Please don't judge us based on this rapid prototype! 😅

A comprehensive agricultural supply chain management system demonstrating database concepts including **Views**, **Stored Procedures**, **Triggers**, **Transactions**, and **Complex Joins**.

## 🎯 Purpose
This project demonstrates practical implementation of advanced database concepts in a real-world scenario, managing the complete supply chain from government procurement to customer purchases.

## 🏗️ Architecture
- **Frontend:** Next.js 14 with TypeScript
- **Backend:** Next.js API Routes
- **Database:** MySQL 8.0+ with advanced SQL features
- **Authentication:** JWT-based role management

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MySQL 8.0+
- pnpm (preferred) or npm

### Setup
1. **Database Setup**
   ```sql
   -- Create database and run schema
   SOURCE sql/schema.sql;
   SOURCE sql/seed.sql;
   ```

2. **Environment Configuration**
   ```bash
   # .env.local
   DB_HOST=localhost
   DB_USER=your_user
   DB_PASSWORD=your_password
   DB_NAME=smc_db
   JWT_SECRET=your_jwt_secret
   ```

3. **Install & Run**
   ```bash
   pnpm install
   pnpm dev
   ```

## 👥 Test Accounts
All accounts use password: `Password123!`

| Role | Email | Access |
|------|-------|---------|
| Admin | `admin@smc.com` | Full system access |
| Farmer | `farmer@smc.com` | Submit proposals |
| Reseller | `reseller@smc.com` | Manage allocations |
| Customer | `customer@smc.com` | Purchase & complaints |
| Transporter | `transporter@smc.com` | Bid on tenders |

## 🎯 Key Features

### Role-Based Dashboards
- **Admin:** Demand management, inventory control, analytics
- **Farmer:** View demands, submit proposals, track submissions
- **Reseller:** Manage allocations, pricing compliance
- **Customer:** Price transparency, purchases, file complaints
- **Transporter:** Tender bidding, fleet management

### Advanced Database Features
- **3 Custom Views** for analytics and reporting
- **2 Stored Procedures** for complex business logic
- **2 Triggers** for automatic data management
- **Transaction Management** for data consistency
- **Complex Joins** across 9+ tables

## 📊 Database Highlights

### Views
- `active_farmers_view` - Farmer performance analytics
- `inventory_status_view` - Real-time inventory monitoring
- `reseller_performance_view` - Reseller metrics with complaint tracking

### Stored Procedures
- `AllocateInventoryToReseller()` - Safe allocation with business rules
- `ProcessComplaint()` - Standardized complaint workflow

### Triggers
- Auto-update inventory status on allocation
- Auto-mark allocations as sold-out on full purchase

## 📁 Project Structure
```
smc/
├── app/
│   ├── (auth)/          # Authentication pages
│   ├── (dashboard)/     # Role-based dashboards
│   ├── prices/             # Public Price Page
│   ├── api/             # API routes with SQL implementations
│   └── layout.tsx       # Root layout
├── components/          # Reusable UI components
├── lib/                 # Database & utility functions
├── sql/                 # Database schema & seed data
└── types/               # TypeScript definitions
```

## 📋 API Endpoints
Comprehensive REST API with role-based access control:
- `/api/auth/*` - Authentication & user management
- `/api/demands/*` - Government procurement
- `/api/submissions/*` - Farmer proposals
- `/api/allocations/*` - Inventory distribution
- `/api/purchases/*` - Customer transactions
- `/api/complaints/*` - Quality assurance
- `/api/tenders/*` - Transport services
- `/api/analytics/*` - Business intelligence

## 📸 Screenshots

### Public Pages
![Homepage](Documentation/SMC%20Screenshots/Homepage.png)
*Main landing page with system overview*

![Price Transparency](Documentation/SMC%20Screenshots/prices.png)
*Public price page showing market rates*

### Authentication
| Login | Registration |
|-------|--------------|
| ![Login](Documentation/SMC%20Screenshots/Auth/login.png) | ![Register](Documentation/SMC%20Screenshots/Auth/register.png) |

### Admin Dashboard
![Admin Dashboard](Documentation/SMC%20Screenshots/Admin/admin.png)
*Complete system overview and management*

| Demands Management | Inventory Control |
|-------------------|-------------------|
| ![Admin Demands](Documentation/SMC%20Screenshots/Admin/admin_demands.png) | ![Admin Inventory](Documentation/SMC%20Screenshots/Admin/admin_inventory.png) |

| Allocations | Submissions | Complaints |
|-------------|-------------|------------|
| ![Admin Allocations](Documentation/SMC%20Screenshots/Admin/admin_allocations.png) | ![Admin Submissions](Documentation/SMC%20Screenshots/Admin/admin_submissions.png) | ![Admin Complaints](Documentation/SMC%20Screenshots/Admin/admin_complaints.png) |

### Farmer Dashboard
![Farmer Dashboard](Documentation/SMC%20Screenshots/Farmer/farmer.png)
*Farmer's main interface*

| View Demands | Submit Proposals | Track Submissions |
|--------------|------------------|-------------------|
| ![Farmer Demands](Documentation/SMC%20Screenshots/Farmer/farmer_demands.png) | ![Farmer Submit](Documentation/SMC%20Screenshots/Farmer/farmer_submit.png) | ![Farmer Submissions](Documentation/SMC%20Screenshots/Farmer/farmer_submissions.png) |

### Reseller Dashboard
![Reseller Dashboard](Documentation/SMC%20Screenshots/Reseller/reseller.png)
*Reseller management interface*

| Manage Allocations | Pricing Compliance |
|-------------------|-------------------|
| ![Reseller Allocations](Documentation/SMC%20Screenshots/Reseller/reseller_allocations.png) | ![Reseller Pricing](Documentation/SMC%20Screenshots/Reseller/reseller_pricing.png) |

### Customer Dashboard
![Customer Dashboard](Documentation/SMC%20Screenshots/Customer/customer.png)
*Customer purchase interface*

| Make Purchase | Purchase History | File Complaints |
|---------------|------------------|-----------------|
| ![Customer Purchase](Documentation/SMC%20Screenshots/Customer/customer_purchase.png) | ![Customer Purchases](Documentation/SMC%20Screenshots/Customer/customer_purchases.png) | ![Customer Complaints](Documentation/SMC%20Screenshots/Customer/customer_complaints.png) |

## �📚 Documentation
- **[ER Diagram (PDF)](Documentation/ER%20Diagram.pdf)** - Complete entity-relationship diagram
- **[SQL Query Feature Mapping (PDF)](Documentation/SQL_QUERY_FEATURE_MAPPING_REPORT.pdf)** - Detailed feature-to-query documentations
- **[Database Schema](sql/schema.sql)** - Complete database structure and table definitions

## 🎓 Academic Context
This project was developed for a Database Management System course to demonstrate:
- Database design principles
- Advanced SQL features implementation
- Transaction management
- Security considerations
- Performance optimization

**Note:** Built under time constraints for academic purposes. Focus is on demonstrating database concepts rather than production-ready code quality.

## ⚠️ Limitations
- Minimal error handling (time constraints)
- Basic UI/UX (focus on backend)
- Limited input validation
- No unit tests (rapid prototype)
- Hardcoded configurations

## 🚦 Routes
- **Public:** `/prices` (price transparency)
- **Auth:** `/login`, `/register`
- **Dashboards:** `/admin`, `/farmer`, `/reseller`, `/customer`, `/transporter`

## 👨‍💻 Contributors
This project was developed as a collaborative effort by:

1. **Ashiqur Rahman Sayem** - Project conceptualization and ideation
2. **Shahriar Ahmed Shovon** - Full-stack development, database design, and system implementation
3. **Shahed Rahman Somoy** - General support and assistance

---

*Built with ❤️ for Database Management System course - demonstrating practical SQL implementations in a full-stack application.*