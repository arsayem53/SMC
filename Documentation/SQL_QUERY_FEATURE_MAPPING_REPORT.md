# Comprehensive SQL Query Feature Mapping Report
## Supply Chain Management (SMC) System

**Generated:** August 19, 2025  
**Database:** MySQL 8.0+  
**Framework:** Next.js with TypeScript  

---

## Table of Contents
1. [Database Architecture Overview](#database-architecture-overview)
2. [Authentication & User Management](#authentication--user-management)
3. [Government Demand Management](#government-demand-management)
4. [Farmer Submission System](#farmer-submission-system)
5. [Inventory Management](#inventory-management)
6. [Allocation Management](#allocation-management)
7. [Purchase Management](#purchase-management)
8. [Complaint Management](#complaint-management)
9. [Tender & Bid System](#tender--bid-system)
10. [Transport Management](#transport-management)
11. [Analytics & Reporting](#analytics--reporting)
12. [Advanced SQL Features](#advanced-sql-features)
13. [API Route to SQL Query Mapping](#api-route-to-sql-query-mapping)

---

## Database Architecture Overview

### Core Tables
- **users** - Authentication and role management
- **government_demands** - Procurement requirements
- **farmer_submissions** - Farmer proposals
- **inventory** - Stock management
- **reseller_allocations** - Distribution management
- **purchases** - Customer transactions
- **complaints** - Quality assurance
- **tenders** - Service procurement
- **tender_bids** - Service proposals

### Transport Extension Tables
- **transport_vehicles** - Fleet management
- **transport_drivers** - Driver management
- **transport_jobs** - Job assignments
- **bid_details** - Enhanced bid information

---

## Authentication & User Management

### Feature: User Registration
**API Route:** `POST /api/auth/register`
**SQL Query:**
```sql
INSERT INTO users (username, email, phone, password_hash, role, is_verified, status)
VALUES (?, ?, ?, ?, ?, ?, ?)
```
**Purpose:** Creates new user accounts with role-based access control

### Feature: User Login
**API Route:** `POST /api/auth/login`
**SQL Query:**
```sql
SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1
```
**Purpose:** Authenticates users using email or username

### Feature: User Profile Management
**API Route:** `GET /api/users/profile`
**SQL Query:**
```sql
SELECT id, username, email, phone, role, is_verified, status, created_at 
FROM users WHERE id = ?
```
**Purpose:** Retrieves user profile information

---

## Government Demand Management

### Feature: Create Government Demand
**API Route:** `POST /api/demands`
**SQL Query:**
```sql
INSERT INTO government_demands 
(crop_type, quantity_required, deadline, price_per_unit, region, status, created_by) 
VALUES (?, ?, ?, ?, ?, 'open', ?)
```
**Purpose:** Creates new government procurement requirements

### Feature: List Government Demands
**API Route:** `GET /api/demands`
**SQL Query:**
```sql
SELECT gd.*, u.username AS created_by_name 
FROM government_demands gd 
LEFT JOIN users u ON gd.created_by = u.id 
WHERE [dynamic_conditions]
ORDER BY gd.created_at DESC
```
**Purpose:** Retrieves filtered list of government demands with creator information

### Feature: Update Demand Status
**API Route:** `PUT /api/demands/[id]`
**SQL Query:**
```sql
UPDATE government_demands 
SET status = ?, deadline = ?, price_per_unit = ? 
WHERE id = ?
```
**Purpose:** Updates demand details and status

---

## Farmer Submission System

### Feature: Submit Farmer Proposal
**API Route:** `POST /api/submissions`
**SQL Query:**
```sql
INSERT INTO farmer_submissions 
(farmer_id, demand_id, expected_yield, harvest_date, location) 
VALUES (?, ?, ?, ?, ?)
```
**Purpose:** Allows farmers to submit proposals for government demands

### Feature: List Farmer Submissions
**API Route:** `GET /api/submissions`
**SQL Query:**
```sql
SELECT fs.*, gd.crop_type, gd.region, u.username AS farmer_name
FROM farmer_submissions fs
LEFT JOIN government_demands gd ON fs.demand_id = gd.id
LEFT JOIN users u ON fs.farmer_id = u.id
WHERE [dynamic_conditions]
ORDER BY fs.created_at DESC
```
**Purpose:** Retrieves submissions with demand and farmer details

### Feature: Update Submission Status
**API Route:** `PUT /api/submissions/[id]`
**SQL Query:**
```sql
UPDATE farmer_submissions 
SET status = ?, expected_yield = ?, harvest_date = ? 
WHERE id = ?
```
**Purpose:** Updates submission details and approval status

### Feature: Farmer-Specific Submissions
**API Route:** `GET /api/submissions/farmer/[id]`
**SQL Query:**
```sql
SELECT fs.*, gd.crop_type, gd.quantity_required, gd.deadline, gd.region
FROM farmer_submissions fs
JOIN government_demands gd ON fs.demand_id = gd.id
WHERE fs.farmer_id = ?
ORDER BY fs.created_at DESC
```
**Purpose:** Retrieves submissions for a specific farmer

---

## Inventory Management

### Feature: View Inventory
**API Route:** `GET /api/inventory`
**SQL Query:**
```sql
SELECT i.*, u.username AS farmer_name 
FROM inventory i
LEFT JOIN users u ON i.source_farmer_id = u.id
ORDER BY i.id DESC
```
**Purpose:** Lists all inventory items with source farmer information

### Feature: Inventory Summary Statistics
**API Route:** `GET /api/inventory` (aggregated data)
**SQL Query:**
```sql
SELECT crop_type, SUM(quantity) AS total_quantity, COUNT(*) AS lot_count 
FROM inventory 
GROUP BY crop_type
```
**Purpose:** Provides crop-wise inventory summaries

### Feature: Add Inventory Item
**API Route:** `POST /api/inventory`
**SQL Query:**
```sql
INSERT INTO inventory 
(crop_type, quantity, unit, source_farmer_id, procurement_date, expiry_date, storage_location, status)
VALUES (?, ?, ?, ?, ?, ?, ?, ?)
```
**Purpose:** Adds new inventory from farmer harvests

---

## Allocation Management

### Feature: Create Allocation (Using Stored Procedure)
**API Route:** `POST /api/allocations`
**SQL Query:**
```sql
CALL AllocateInventoryToReseller(?, ?, ?, ?)
-- Parameters: inventory_id, reseller_id, quantity, max_selling_price
```
**Stored Procedure Logic:**
```sql
CREATE PROCEDURE AllocateInventoryToReseller(
    IN p_inventory_id INT,
    IN p_reseller_id INT,
    IN p_quantity INT,
    IN p_max_selling_price DECIMAL(10,2)
)
BEGIN
    DECLARE available_quantity INT DEFAULT 0;
    DECLARE gov_price DECIMAL(10,2) DEFAULT 0.00;

    SELECT quantity INTO available_quantity 
    FROM inventory 
    WHERE id = p_inventory_id AND status IN ('in_storage','allocated')
    FOR UPDATE;

    IF available_quantity >= p_quantity AND p_quantity > 0 THEN
        SET gov_price = p_max_selling_price * 0.85; -- 15% margin to government

        INSERT INTO reseller_allocations 
            (reseller_id, inventory_id, allocated_quantity, government_price, max_selling_price)
        VALUES (p_reseller_id, p_inventory_id, p_quantity, gov_price, p_max_selling_price);

        UPDATE inventory 
        SET quantity = quantity - p_quantity,
            status = CASE WHEN quantity - p_quantity = 0 THEN 'allocated' ELSE status END
        WHERE id = p_inventory_id;
    END IF;
END
```
**Purpose:** Safely allocates inventory to resellers with business logic validation

### Feature: List All Allocations
**API Route:** `GET /api/allocations`
**SQL Query:**
```sql
SELECT ra.*, u.username AS reseller_name, i.crop_type, i.quantity AS total_inventory_quantity
FROM reseller_allocations ra
LEFT JOIN users u ON ra.reseller_id = u.id
LEFT JOIN inventory i ON ra.inventory_id = i.id
ORDER BY ra.allocation_date DESC
```
**Purpose:** Lists all allocations with reseller and inventory details

### Feature: Reseller-Specific Allocations
**API Route:** `GET /api/allocations/reseller/[id]`
**SQL Query:**
```sql
SELECT ra.*, i.crop_type, i.unit 
FROM reseller_allocations ra
JOIN inventory i ON ra.inventory_id = i.id
WHERE ra.reseller_id = ?
ORDER BY ra.allocation_date DESC
```
**Purpose:** Retrieves allocations for a specific reseller

### Feature: Update Allocation
**API Route:** `PUT /api/allocations/[id]`
**SQL Query:**
```sql
UPDATE reseller_allocations 
SET allocated_quantity = ?, max_selling_price = ?, status = ?
WHERE id = ?
```
**Purpose:** Updates allocation details with role-based restrictions

### Feature: Delete Allocation
**API Route:** `DELETE /api/allocations/[id]`
**Validation Query:**
```sql
SELECT COUNT(*) as count FROM purchases WHERE allocation_id = ?
```
**Deletion Query:**
```sql
DELETE FROM reseller_allocations WHERE id = ?
```
**Purpose:** Safely deletes allocations after checking for existing sales

---

## Purchase Management

### Feature: Record Purchase
**API Route:** `POST /api/purchases`
**SQL Query:**
```sql
INSERT INTO purchases 
(customer_id, reseller_id, allocation_id, quantity, unit_price, total_amount)
VALUES (?, ?, ?, ?, ?, ?)
```
**Purpose:** Records customer purchases from resellers

### Feature: List Purchases
**API Route:** `GET /api/purchases`
**SQL Query:**
```sql
SELECT p.*, c.username AS customer_name, r.username AS reseller_name, 
       ra.inventory_id, i.crop_type
FROM purchases p
LEFT JOIN users c ON p.customer_id = c.id
LEFT JOIN users r ON p.reseller_id = r.id
LEFT JOIN reseller_allocations ra ON p.allocation_id = ra.id
LEFT JOIN inventory i ON ra.inventory_id = i.id
WHERE [role_based_conditions]
ORDER BY p.purchase_date DESC
```
**Purpose:** Retrieves purchase history with comprehensive details

### Feature: Update Purchase
**API Route:** `PUT /api/purchases/[id]`
**Ownership Validation:**
```sql
SELECT reseller_id FROM purchases WHERE id = ?
```
**Update Query:**
```sql
UPDATE purchases 
SET quantity = ?, unit_price = ?, total_amount = ?
WHERE id = ?
```
**Purpose:** Updates purchase details with ownership validation

---

## Complaint Management

### Feature: File Complaint
**API Route:** `POST /api/complaints`
**SQL Query:**
```sql
INSERT INTO complaints 
(customer_id, reseller_id, reported_price, max_allowed_price, description, evidence_photo)
VALUES (?, ?, ?, ?, ?, ?)
```
**Purpose:** Allows customers to file price violation complaints

### Feature: List Complaints
**API Route:** `GET /api/complaints`
**SQL Query:**
```sql
SELECT c.*, u.username AS customer_name, r.username AS reseller_name 
FROM complaints c
LEFT JOIN users u ON c.customer_id = u.id
LEFT JOIN users r ON c.reseller_id = r.id
WHERE [role_and_status_filters]
ORDER BY c.created_at DESC
```
**Purpose:** Lists complaints with customer and reseller information

### Feature: Update Complaint Status
**API Route:** `PUT /api/complaints/[id]`
**SQL Query:**
```sql
UPDATE complaints 
SET status = ?, admin_notes = ?, 
    resolved_at = CASE WHEN ? IN ('resolved','dismissed') THEN CURRENT_TIMESTAMP ELSE resolved_at END
WHERE id = ?
```
**Purpose:** Updates complaint status with automatic timestamp management

### Feature: Process Complaint (Stored Procedure)
**Alternative Implementation:**
```sql
CALL ProcessComplaint(?, ?, ?)
-- Parameters: complaint_id, admin_notes, new_status
```
**Purpose:** Standardized complaint processing workflow

---

## Tender & Bid System

### Feature: Create Tender
**API Route:** `POST /api/tenders`
**SQL Query:**
```sql
INSERT INTO tenders 
(title, description, service_type, budget_range, deadline, location)
VALUES (?, ?, ?, ?, ?, ?)
```
**Purpose:** Creates new service tenders

### Feature: List Tenders with Bid Count
**API Route:** `GET /api/tenders`
**SQL Query:**
```sql
SELECT t.*, COUNT(tb.id) AS bid_count
FROM tenders t
LEFT JOIN tender_bids tb ON t.id = tb.tender_id
WHERE [status_and_service_filters]
GROUP BY t.id
ORDER BY t.created_at DESC
```
**Purpose:** Lists tenders with bid statistics

### Feature: Active Tenders
**API Route:** `GET /api/tenders/active`
**SQL Query:**
```sql
SELECT * FROM tenders 
WHERE status = 'open' AND deadline > CURDATE()
ORDER BY deadline ASC
```
**Purpose:** Retrieves currently active tenders

### Feature: Submit Bid
**API Route:** `POST /api/tenders/[id]/bid`
**SQL Query:**
```sql
INSERT INTO tender_bids 
(tender_id, bidder_id, bid_amount, proposal, delivery_time, notes)
VALUES (?, ?, ?, ?, ?, ?)
```
**Purpose:** Allows transporters to submit bids

### Feature: List All Bids
**API Route:** `GET /api/bids`
**SQL Query:**
```sql
SELECT tb.*, t.title AS tender_title, t.service_type, u.username AS bidder_name
FROM tender_bids tb
LEFT JOIN tenders t ON tb.tender_id = t.id
LEFT JOIN users u ON tb.bidder_id = u.id
WHERE [tender_and_bidder_filters]
ORDER BY tb.submitted_at DESC
```
**Purpose:** Lists all bids with tender and bidder details

---

## Transport Management

### Feature: Fleet Management
**API Route:** `GET /api/fleet`
**SQL Query:**
```sql
SELECT tv.*, td.name AS driver_name
FROM transport_vehicles tv
LEFT JOIN transport_drivers td ON tv.driver_id = td.id
WHERE tv.transporter_id = ?
ORDER BY tv.created_at DESC
```
**Purpose:** Manages transport fleet for transporters

### Feature: Job Management
**API Route:** `GET /api/jobs`
**SQL Query:**
```sql
SELECT tj.*, t.title AS tender_title, tv.vehicle_number, td.name AS driver_name
FROM transport_jobs tj
LEFT JOIN tenders t ON tj.tender_id = t.id
LEFT JOIN transport_vehicles tv ON tj.vehicle_id = tv.id
LEFT JOIN transport_drivers td ON tj.driver_id = td.id
WHERE tj.transporter_id = ?
ORDER BY tj.created_at DESC
```
**Purpose:** Tracks transport job assignments and status

---

## Analytics & Reporting

### Feature: Admin Dashboard Analytics
**API Route:** `GET /api/analytics/dashboard`

**Procurement Analysis:**
```sql
SELECT crop_type, SUM(quantity_required) AS total_demand, 
       COUNT(*) AS demand_count, AVG(price_per_unit) AS avg_price
FROM government_demands 
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 3 MONTH)
GROUP BY crop_type
ORDER BY total_demand DESC
```

**Regional Supply-Demand Analysis:**
```sql
SELECT gd.region, gd.crop_type,
       SUM(gd.quantity_required) AS total_demand,
       SUM(fs.expected_yield) AS total_supply,
       (SUM(fs.expected_yield) - SUM(gd.quantity_required)) AS supply_gap
FROM government_demands gd
LEFT JOIN farmer_submissions fs ON gd.id = fs.demand_id
GROUP BY gd.region, gd.crop_type
```

**Reseller Performance (View):**
```sql
SELECT * FROM reseller_performance_view
```
**Purpose:** Comprehensive dashboard analytics for administrators

### Feature: Pricing Management & Compliance
**API Route:** `GET /api/pricing`

**Pricing Statistics:**
```sql
SELECT 
  COUNT(*) as total_crops,
  AVG(CASE 
    WHEN max_selling_price > 0 THEN 
      ((max_selling_price - government_price) / government_price) * 100
    ELSE 0 
  END) as avg_margin,
  COUNT(CASE WHEN max_selling_price <= max_selling_price THEN 1 END) as compliant_prices,
  COUNT(CASE WHEN max_selling_price > max_selling_price * 1.15 THEN 1 END) as violations
FROM reseller_allocations a
JOIN inventory i ON a.inventory_id = i.id
WHERE a.reseller_id = ? AND a.status = 'active'
```

**Detailed Pricing with Compliance:**
```sql
SELECT 
  a.id, i.crop_type, a.max_selling_price as current_price,
  a.max_selling_price as max_allowed_price, a.government_price as market_price,
  CASE 
    WHEN a.max_selling_price > 0 THEN 
      ((a.max_selling_price - a.government_price) / a.government_price) * 100
    ELSE 0 
  END as margin_percentage,
  a.allocation_date as last_updated, a.status,
  CASE 
    WHEN a.max_selling_price > a.max_selling_price * 1.15 THEN 'violation'
    WHEN a.max_selling_price > a.max_selling_price * 1.10 THEN 'warning'
    ELSE 'compliant'
  END as compliance_status
FROM reseller_allocations a
JOIN inventory i ON a.inventory_id = i.id
WHERE a.reseller_id = ? AND a.status = 'active'
ORDER BY a.allocation_date DESC
```
**Purpose:** Monitors pricing compliance and calculates profit margins

### Feature: Bid Statistics & Performance
**API Route:** `GET /api/bids-stats`
**SQL Query:**
```sql
SELECT 
  COUNT(*) as total_bids,
  COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_bids,
  COUNT(CASE WHEN status = 'accepted' THEN 1 END) as won_bids,
  CASE 
    WHEN COUNT(*) > 0 THEN 
      (COUNT(CASE WHEN status = 'accepted' THEN 1 END) * 100.0 / COUNT(*))
    ELSE 0 
  END as success_rate
FROM tender_bids 
WHERE bidder_id = ?
```
**Purpose:** Calculates bidding success rates for transporters

---

## Advanced SQL Features

### Views Implementation

#### 1. Active Farmers View
```sql
CREATE VIEW active_farmers_view AS
SELECT 
    u.id, u.username, u.email, u.phone,
    COUNT(fs.id) AS total_submissionas,
    COALESCE(SUM(fs.expected_yield),0) AS total_expected_yield
FROM users u
LEFT JOIN farmer_submissions fs ON u.id = fs.farmer_id
WHERE u.role = 'farmer' AND u.status = 'active'
GROUP BY u.id;
```
**Usage:** Analytics and farmer performance tracking

#### 2. Inventory Status View
```sql
CREATE VIEW inventory_status_view AS
SELECT 
    i.id, i.crop_type, i.quantity, i.unit,
    u.username AS farmer_name, i.procurement_date, i.status
FROM inventory i
LEFT JOIN users u ON i.source_farmer_id = u.id;
```
**Usage:** Simplified inventory monitoring

#### 3. Reseller Performance View
```sql
CREATE VIEW reseller_performance_view AS
SELECT 
    u.id, u.username,
    COUNT(ra.id) AS total_allocations,
    COALESCE(SUM(ra.allocated_quantity),0) AS total_quantity_received,
    AVG(p.unit_price) AS avg_selling_price,
    COUNT(c.id) AS complaint_count
FROM users u
LEFT JOIN reseller_allocations ra ON u.id = ra.reseller_id
LEFT JOIN purchases p ON u.id = p.reseller_id
LEFT JOIN complaints c ON u.id = c.reseller_id
WHERE u.role = 'reseller'
GROUP BY u.id;
```
**Usage:** Dashboard analytics and performance evaluation

### Stored Procedures

#### 1. AllocateInventoryToReseller
**Purpose:** Safe inventory allocation with business logic
**Features:** 
- Transaction safety
- Quantity validation
- Automatic government price calculation (15% margin)
- Inventory status management

#### 2. ProcessComplaint
**Purpose:** Standardized complaint resolution workflow
**Features:**
- Status management
- Automatic timestamp handling
- Admin notes tracking

### Triggers

#### 1. update_inventory_after_allocation
```sql
CREATE TRIGGER update_inventory_after_allocation
AFTER INSERT ON reseller_allocations
FOR EACH ROW
BEGIN
    UPDATE inventory 
    SET status = 'allocated'
    WHERE id = NEW.inventory_id AND quantity = 0;
END
```
**Purpose:** Automatically updates inventory status when fully allocated

#### 2. log_purchase_transaction
```sql
CREATE TRIGGER log_purchase_transaction
AFTER INSERT ON purchases
FOR EACH ROW
BEGIN
    UPDATE reseller_allocations 
    SET status = CASE 
        WHEN (
            SELECT COALESCE(SUM(p2.quantity), 0)
            FROM purchases p2
            WHERE p2.allocation_id = NEW.allocation_id
        ) >= allocated_quantity THEN 'sold_out'
        ELSE status 
    END
    WHERE id = NEW.allocation_id;
END
```
**Purpose:** Automatically marks allocations as sold out when fully purchased

### Transaction Management

#### Allocation Process
```sql
BEGIN TRANSACTION;
CALL AllocateInventoryToReseller(?, ?, ?, ?);
COMMIT; -- or ROLLBACK on error
```

#### Purchase Recording
```sql
-- Atomic purchase operation with error handling
BEGIN;
INSERT INTO purchases (...) VALUES (...);
-- Trigger automatically updates allocation status
COMMIT;
```

---

## API Route to SQL Query Mapping

| API Route | HTTP Method | Primary SQL Operations | Advanced Features |
|-----------|-------------|----------------------|-------------------|
| `/api/auth/register` | POST | INSERT users | Password hashing |
| `/api/auth/login` | POST | SELECT users | Multi-field lookup |
| `/api/demands` | GET/POST | SELECT/INSERT government_demands | Dynamic filtering |
| `/api/submissions` | GET/POST | SELECT/INSERT farmer_submissions | Multi-table joins |
| `/api/inventory` | GET | SELECT inventory | Aggregation, LEFT JOIN |
| `/api/allocations` | GET/POST | SELECT/CALL procedure | Stored procedure, transactions |
| `/api/allocations/[id]` | PUT/DELETE | UPDATE/DELETE | Ownership validation |
| `/api/purchases` | GET/POST | SELECT/INSERT purchases | 4-table joins |
| `/api/complaints` | GET/POST | SELECT/INSERT complaints | Role-based filtering |
| `/api/tenders` | GET/POST | SELECT/INSERT tenders | Aggregation with GROUP BY |
| `/api/bids` | GET/POST | SELECT/INSERT tender_bids | Success rate calculations |
| `/api/analytics/dashboard` | GET | Multiple SELECT with views | Complex aggregations |
| `/api/pricing` | GET | Complex SELECT with CASE | Compliance calculations |
| `/api/bids-stats` | GET | Aggregated SELECT | Statistical analysis |

---

## Performance Considerations

### Indexes
- Primary keys on all tables (AUTO_INCREMENT)
- Foreign key indexes for join optimization
- Composite indexes on frequently queried combinations

### Query Optimization
- Use of prepared statements for security and performance
- Efficient JOIN strategies (LEFT JOIN for optional relationships)
- Proper WHERE clause ordering for index utilization
- LIMIT clauses for paginated results

### Connection Management
- Connection pooling for scalability
- Transaction management for data consistency
- Proper connection release in finally blocks

---

## Security Implementation

### SQL Injection Prevention
- Parameterized queries throughout
- Input validation before database operations
- Type checking for numeric parameters

### Authorization
- Role-based access control at query level
- Ownership validation for user-specific data
- Admin-only operations protection

### Data Integrity
- Foreign key constraints
- Check constraints for enum values
- Trigger-based business rule enforcement

---

## Summary

This SMC system demonstrates enterprise-level database design with:

- **15+ API endpoints** with specific SQL implementations
- **3 custom views** for analytics and reporting
- **2 stored procedures** for complex business logic
- **2 triggers** for automatic data management
- **Comprehensive transaction management** for data consistency
- **Advanced JOIN patterns** across 9+ tables
- **Statistical aggregations** for business intelligence
- **Role-based security** at the database level

Each feature is mapped to specific SQL queries, making it easy to trace functionality to database operations and optimize performance as needed.
