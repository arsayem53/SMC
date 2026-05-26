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