-- LifeNet Database Schema
CREATE DATABASE IF NOT EXISTS lifenet CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lifenet;

-- USERS
CREATE TABLE users (
  user_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(120) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN','HOSPITAL','BLOODBANK') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- HOSPITAL
CREATE TABLE hospital (
  hospital_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  hospital_name VARCHAR(160),
  city VARCHAR(80),
  contact_number VARCHAR(20),
  license_no VARCHAR(50),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- BLOOD BANK
CREATE TABLE blood_bank (
  bank_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  bank_name VARCHAR(160),
  city VARCHAR(80),
  contact_number VARCHAR(20),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- BLOOD INVENTORY
CREATE TABLE blood_inventory (
  inventory_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  bank_id BIGINT,
  blood_group ENUM('A+','A-','B+','B-','O+','O-','AB+','AB-'),
  units INT DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY (bank_id,blood_group),
  FOREIGN KEY (bank_id) REFERENCES blood_bank(bank_id) ON DELETE CASCADE
);

-- ORGAN CATEGORIES
CREATE TABLE organ_category (
  category_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(80),
  description VARCHAR(255),
  expiration_hours INT,
  status ENUM('Active','Inactive') DEFAULT 'Active'
);

-- ORGANS
CREATE TABLE organ (
  organ_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  donor_id BIGINT,
  category_id BIGINT,
  description VARCHAR(255),
  time_window_hours INT,
  units INT DEFAULT 1,
  pin_code VARCHAR(10),
  status ENUM('Available','Allocated','Unavailable') DEFAULT 'Available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES organ_category(category_id) ON DELETE SET NULL
);

-- REQUESTS
CREATE TABLE request (
  request_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  hospital_id BIGINT,
  request_type ENUM('ORGAN','BLOOD'),
  details VARCHAR(255),
  organ_name VARCHAR(80),
  blood_group ENUM('A+','A-','B+','B-','O+','O-','AB+','AB-'),
  quantity INT DEFAULT 1,
  priority ENUM('ROUTINE','URGENT') DEFAULT 'ROUTINE',
  status ENUM('Pending','Matched','Allocated','Closed','Cancelled') DEFAULT 'Pending',
  request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospital(hospital_id) ON DELETE CASCADE
);

-- EMERGENCY ALERTS
CREATE TABLE emergency_alert (
  alert_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  request_id BIGINT,
  alert_message VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES request(request_id) ON DELETE CASCADE
);

-- ACTIVITY FEED
CREATE TABLE activity_feed (
  log_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT,
  action_type VARCHAR(80),
  details VARCHAR(400),
  log_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

-- KPI VIEW
CREATE OR REPLACE VIEW v_kpis AS
SELECT
 (SELECT COUNT(*) FROM hospital) AS enrolled_centers,
 (SELECT COALESCE(SUM(units),0) FROM blood_inventory) AS total_blood_units,
 (SELECT COUNT(*) FROM request WHERE status IN ('Pending','Matched')) AS active_requests,
 (SELECT COUNT(*) FROM emergency_alert) AS total_alerts;

-- TRIGGER: auto alert on URGENT requests
DELIMITER $$
CREATE TRIGGER trg_urgent_request AFTER INSERT ON request
FOR EACH ROW BEGIN
  IF NEW.priority='URGENT' THEN
    INSERT INTO emergency_alert(request_id,alert_message)
    VALUES(NEW.request_id,CONCAT('URGENT ',NEW.request_type,' request: ',NEW.details));
  END IF;
END$$
DELIMITER ;

-- ADMIN LOGIN
INSERT INTO users(email,password_hash,role)
VALUES ('abhisek@lifenet.app', '$2b$10$CyQ5oF2bshszrjS.C1pXgOSiM1Yf9c7a8.tgeA0SEJpxUQxD4vH6S', 'ADMIN');
