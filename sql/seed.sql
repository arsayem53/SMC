-- SMC Demo Seed Data (minimal)
-- Run AFTER schema.sql

START TRANSACTION;

-- Clear data (dev only)
SET FOREIGN_KEY_CHECKS=0;
TRUNCATE TABLE purchases;
TRUNCATE TABLE reseller_allocations;
TRUNCATE TABLE inventory;
TRUNCATE TABLE tender_bids;
TRUNCATE TABLE tenders;
TRUNCATE TABLE farmer_submissions;
TRUNCATE TABLE government_demands;
TRUNCATE TABLE complaints;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS=1;

-- Users
-- Password for all demo users: Password123!
INSERT INTO users (username, email, phone, password_hash, role, is_verified, status) VALUES
  ('admin1', 'admin@smc.com', '1000000000', '$2a$10$NJhsuxZ3nn7OH9k3WdaF6e0WGDhB/FUyUGfZ0467Y21ODjcy2Lb8S', 'admin', TRUE, 'active'),
  ('farmer1', 'farmer@smc.com', '1000000001', '$2a$10$NJhsuxZ3nn7OH9k3WdaF6e0WGDhB/FUyUGfZ0467Y21ODjcy2Lb8S', 'farmer', TRUE, 'active'),
  ('reseller1', 'reseller@smc.com', '1000000002', '$2a$10$NJhsuxZ3nn7OH9k3WdaF6e0WGDhB/FUyUGfZ0467Y21ODjcy2Lb8S', 'reseller', TRUE, 'active'),
  ('customer1', 'customer@smc.com', '1000000003', '$2a$10$NJhsuxZ3nn7OH9k3WdaF6e0WGDhB/FUyUGfZ0467Y21ODjcy2Lb8S', 'customer', TRUE, 'active'),
  ('transporter1', 'transporter@smc.com', '1000000004', '$2a$10$NJhsuxZ3nn7OH9k3WdaF6e0WGDhB/FUyUGfZ0467Y21ODjcy2Lb8S', 'transporter', TRUE, 'active');

-- Government demand
INSERT INTO government_demands (crop_type, quantity_required, deadline, price_per_unit, region, status, created_by)
VALUES ('Wheat', 5000, DATE_ADD(CURDATE(), INTERVAL 30 DAY), 12.50, 'North', 'open', 1);

-- Farmer submission (linked to demand)
INSERT INTO farmer_submissions (farmer_id, demand_id, expected_yield, harvest_date, location, status)
VALUES (2, 1, 1200, DATE_ADD(CURDATE(), INTERVAL 20 DAY), 'Village A', 'submitted');

-- Inventory lots
INSERT INTO inventory (crop_type, quantity, unit, source_farmer_id, procurement_date, expiry_date, storage_location, status)
VALUES 
  ('Wheat', 2000, 'kg', 2, DATE_SUB(CURDATE(), INTERVAL 2 DAY), DATE_ADD(CURDATE(), INTERVAL 120 DAY), 'Warehouse 1', 'in_storage'),
  ('Rice', 1000, 'kg', 2, DATE_SUB(CURDATE(), INTERVAL 5 DAY), DATE_ADD(CURDATE(), INTERVAL 90 DAY), 'Warehouse 2', 'in_storage');

-- Allocation to reseller (call proc equivalent)
-- For seed simplicity, insert directly with a reasonable price
INSERT INTO reseller_allocations (reseller_id, inventory_id, allocated_quantity, government_price, max_selling_price, status)
VALUES (3, 1, 500, 10.63, 12.50, 'active');

-- Tender
INSERT INTO tenders (title, description, service_type, budget_range, deadline, location, status)
VALUES ('Transport Wheat to City Depot', 'Require truck transport for allocated wheat', 'transport', 50000, DATE_ADD(CURDATE(), INTERVAL 15 DAY), 'City Depot', 'open');

-- Public complaints/purchases sample (optional)
INSERT INTO purchases (customer_id, reseller_id, allocation_id, quantity, unit_price, total_amount)
VALUES (4, 3, 1, 50, 12.00, 600.00);

INSERT INTO complaints (customer_id, reseller_id, reported_price, max_allowed_price, description, evidence_photo, status)
VALUES (4, 3, 14.00, 12.50, 'Price exceeded government cap', 'https://smc.com/photo.jpg', 'pending');

COMMIT; 