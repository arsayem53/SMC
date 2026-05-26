-- SMC Database Schema
-- Run this file in MySQL 8.0+

-- Drop existing tables (for dev only)
SET FOREIGN_KEY_CHECKS=0;
DROP TABLE IF EXISTS purchases;
DROP TABLE IF EXISTS reseller_allocations;
DROP TABLE IF EXISTS inventory;
DROP TABLE IF EXISTS tender_bids;
DROP TABLE IF EXISTS tenders;
DROP TABLE IF EXISTS farmer_submissions;
DROP TABLE IF EXISTS government_demands;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS=1;

-- Users table
CREATE TABLE users (
	id INT PRIMARY KEY AUTO_INCREMENT,
	username VARCHAR(50) UNIQUE NOT NULL,
	email VARCHAR(100) UNIQUE NOT NULL,
	phone VARCHAR(15) NOT NULL,
	password_hash VARCHAR(255) NOT NULL,
	role ENUM('admin','farmer','reseller','customer','transporter') NOT NULL,
	is_verified BOOLEAN DEFAULT FALSE,
	status ENUM('active','suspended','pending') DEFAULT 'pending',
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Government demands
CREATE TABLE government_demands (
	id INT PRIMARY KEY AUTO_INCREMENT,
	crop_type VARCHAR(100) NOT NULL,
	quantity_required INT NOT NULL,
	deadline DATE NOT NULL,
	price_per_unit DECIMAL(10,2),
	region VARCHAR(100),
	status ENUM('open','closed','fulfilled') DEFAULT 'open',
	created_by INT,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Farmer submissions
CREATE TABLE farmer_submissions (
	id INT PRIMARY KEY AUTO_INCREMENT,
	farmer_id INT NOT NULL,
	demand_id INT NOT NULL,
	expected_yield INT NOT NULL,
	harvest_date DATE NOT NULL,
	location VARCHAR(255),
	status ENUM('submitted','approved','rejected','harvested') DEFAULT 'submitted',
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (farmer_id) REFERENCES users(id),
	FOREIGN KEY (demand_id) REFERENCES government_demands(id)
);

-- Tenders
CREATE TABLE tenders (
	id INT PRIMARY KEY AUTO_INCREMENT,
	title VARCHAR(255) NOT NULL,
	description TEXT,
	service_type ENUM('transport','storage','labor') NOT NULL,
	budget_range DECIMAL(10,2),
	deadline DATE NOT NULL,
	location VARCHAR(255),
	status ENUM('open','closed','awarded') DEFAULT 'open',
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tender bids
CREATE TABLE tender_bids (
	id INT PRIMARY KEY AUTO_INCREMENT,
	tender_id INT NOT NULL,
	bidder_id INT NOT NULL,
	bid_amount DECIMAL(10,2) NOT NULL,
	proposal TEXT,
	status ENUM('pending','accepted','rejected') DEFAULT 'pending',
	submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (tender_id) REFERENCES tenders(id),
	FOREIGN KEY (bidder_id) REFERENCES users(id)
);

-- Inventory
CREATE TABLE inventory (
	id INT PRIMARY KEY AUTO_INCREMENT,
	crop_type VARCHAR(100) NOT NULL,
	quantity INT NOT NULL,
	unit VARCHAR(20) DEFAULT 'kg',
	source_farmer_id INT,
	procurement_date DATE,
	expiry_date DATE,
	storage_location VARCHAR(255),
	status ENUM('in_storage','allocated','sold') DEFAULT 'in_storage',
	FOREIGN KEY (source_farmer_id) REFERENCES users(id)
);

-- Reseller allocations
CREATE TABLE reseller_allocations (
	id INT PRIMARY KEY AUTO_INCREMENT,
	reseller_id INT NOT NULL,
	inventory_id INT NOT NULL,
	allocated_quantity INT NOT NULL,
	government_price DECIMAL(10,2) NOT NULL,
	max_selling_price DECIMAL(10,2) NOT NULL,
	allocation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	status ENUM('active','sold_out','expired') DEFAULT 'active',
	FOREIGN KEY (reseller_id) REFERENCES users(id),
	FOREIGN KEY (inventory_id) REFERENCES inventory(id)
);

-- Purchases
CREATE TABLE purchases (
	id INT PRIMARY KEY AUTO_INCREMENT,
	customer_id INT NOT NULL,
	reseller_id INT NOT NULL,
	allocation_id INT NOT NULL,
	quantity INT NOT NULL,
	unit_price DECIMAL(10,2) NOT NULL,
	total_amount DECIMAL(10,2) NOT NULL,
	purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (customer_id) REFERENCES users(id),
	FOREIGN KEY (reseller_id) REFERENCES users(id),
	FOREIGN KEY (allocation_id) REFERENCES reseller_allocations(id)
);

-- Complaints
CREATE TABLE complaints (
	id INT PRIMARY KEY AUTO_INCREMENT,
	customer_id INT NOT NULL,
	reseller_id INT NOT NULL,
	reported_price DECIMAL(10,2) NOT NULL,
	max_allowed_price DECIMAL(10,2) NOT NULL,
	description TEXT,
	evidence_photo VARCHAR(255),
	status ENUM('pending','investigating','resolved','dismissed') DEFAULT 'pending',
	admin_notes TEXT,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	resolved_at TIMESTAMP NULL,
	FOREIGN KEY (customer_id) REFERENCES users(id),
	FOREIGN KEY (reseller_id) REFERENCES users(id)
);

-- Views
DROP VIEW IF EXISTS active_farmers_view;
CREATE VIEW active_farmers_view AS
SELECT 
	u.id, u.username, u.email, u.phone,
	COUNT(fs.id) AS total_submissions,
	COALESCE(SUM(fs.expected_yield),0) AS total_expected_yield
FROM users u
LEFT JOIN farmer_submissions fs ON u.id = fs.farmer_id
WHERE u.role = 'farmer' AND u.status = 'active'
GROUP BY u.id;

DROP VIEW IF EXISTS inventory_status_view;
CREATE VIEW inventory_status_view AS
SELECT 
	i.id, i.crop_type, i.quantity, i.unit,
	u.username AS farmer_name, i.procurement_date, i.status
FROM inventory i
LEFT JOIN users u ON i.source_farmer_id = u.id;

DROP VIEW IF EXISTS reseller_performance_view;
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

-- Procedures
DELIMITER //
DROP PROCEDURE IF EXISTS AllocateInventoryToReseller //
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
END //
DELIMITER ;

DELIMITER //
DROP PROCEDURE IF EXISTS ProcessComplaint //
CREATE PROCEDURE ProcessComplaint(
	IN p_complaint_id INT,
	IN p_admin_notes TEXT,
	IN p_new_status VARCHAR(20)
)
BEGIN
	UPDATE complaints 
	SET status = p_new_status,
		admin_notes = p_admin_notes,
		resolved_at = CASE WHEN p_new_status IN ('resolved','dismissed') THEN CURRENT_TIMESTAMP ELSE resolved_at END
	WHERE id = p_complaint_id;
END //
DELIMITER ;

-- Triggers
DELIMITER //
DROP TRIGGER IF EXISTS update_inventory_after_allocation //
CREATE TRIGGER update_inventory_after_allocation
AFTER INSERT ON reseller_allocations
FOR EACH ROW
BEGIN
	UPDATE inventory 
	SET status = 'allocated'
	WHERE id = NEW.inventory_id AND quantity = 0;
END //
DELIMITER ;

DELIMITER //
DROP TRIGGER IF EXISTS log_purchase_transaction //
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
END //
DELIMITER ;

-- Transport fleet management tables
CREATE TABLE transport_vehicles (
	id INT PRIMARY KEY AUTO_INCREMENT,
	transporter_id INT NOT NULL,
	vehicle_number VARCHAR(50) UNIQUE NOT NULL,
	vehicle_type ENUM('light_truck','medium_truck','heavy_truck','trailer','refrigerated') NOT NULL,
	capacity INT NOT NULL, -- in kg
	status ENUM('available','in_transit','maintenance','offline') DEFAULT 'available',
	current_location VARCHAR(255),
	driver_id INT,
	last_maintenance DATE,
	next_maintenance DATE,
	fuel_efficiency DECIMAL(4,2), -- km per liter
	insurance_expiry DATE,
	permit_expiry DATE,
	total_distance INT DEFAULT 0, -- total kilometers
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (transporter_id) REFERENCES users(id),
	FOREIGN KEY (driver_id) REFERENCES users(id)
);

CREATE TABLE transport_drivers (
	id INT PRIMARY KEY AUTO_INCREMENT,
	transporter_id INT NOT NULL,
	name VARCHAR(100) NOT NULL,
	license_number VARCHAR(50) UNIQUE NOT NULL,
	phone VARCHAR(15) NOT NULL,
	experience_years INT DEFAULT 0,
	status ENUM('available','assigned','on_leave','terminated') DEFAULT 'available',
	current_location VARCHAR(255),
	assigned_vehicle_id INT,
	rating DECIMAL(3,2) DEFAULT 0.00,
	total_trips INT DEFAULT 0,
	license_expiry DATE,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (transporter_id) REFERENCES users(id),
	FOREIGN KEY (assigned_vehicle_id) REFERENCES transport_vehicles(id)
);

CREATE TABLE transport_jobs (
	id INT PRIMARY KEY AUTO_INCREMENT,
	tender_id INT,
	transporter_id INT NOT NULL,
	pickup_location VARCHAR(255) NOT NULL,
	delivery_location VARCHAR(255) NOT NULL,
	crop_type VARCHAR(100),
	quantity INT NOT NULL, -- in kg
	pickup_date DATE NOT NULL,
	delivery_date DATE,
	actual_pickup_date DATE,
	actual_delivery_date DATE,
	status ENUM('pending','assigned','in_transit','delivered','cancelled') DEFAULT 'pending',
	vehicle_id INT,
	driver_id INT,
	distance INT, -- in km
	total_payment DECIMAL(10,2),
	payment_status ENUM('pending','partial','paid') DEFAULT 'pending',
	pickup_contact VARCHAR(15),
	delivery_contact VARCHAR(15),
	special_instructions TEXT,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (tender_id) REFERENCES tenders(id),
	FOREIGN KEY (transporter_id) REFERENCES users(id),
	FOREIGN KEY (vehicle_id) REFERENCES transport_vehicles(id),
	FOREIGN KEY (driver_id) REFERENCES transport_drivers(id)
);

-- Additional table for bid details (extending the simple tender_bids)
CREATE TABLE bid_details (
	id INT PRIMARY KEY AUTO_INCREMENT,
	bid_id INT NOT NULL,
	proposed_timeline INT, -- in hours
	vehicle_details TEXT,
	experience_description TEXT,
	client_feedback TEXT,
	ranking INT,
	total_bids_on_tender INT,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (bid_id) REFERENCES tender_bids(id)
);

-- Update existing tender_bids to include delivery_time
ALTER TABLE tender_bids 
ADD COLUMN delivery_time INT DEFAULT 24, -- in hours
ADD COLUMN notes TEXT;

-- Useful Aggregation Views/Queries can be run from app-level. 