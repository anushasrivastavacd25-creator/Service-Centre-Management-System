-- Vehicle Service Centre Job Card Management System - MySQL 8 schema (InnoDB)
-- Column names follow the "FDS field names list" (DB.pdf): Java field jobCardNumber <-> column job_card_number <-> JSON "jobCardNumber".
-- Every table has its own primary key (id), so two customers or technicians may share a name.
-- Optional: Spring Boot (ddl-auto=update) creates these tables automatically.
-- Run this if you want the schema explicitly (e.g. for the ER diagram / screenshots).

CREATE DATABASE IF NOT EXISTS service_centre;
USE service_centre;

-- Sign-in accounts (the backend creates the first one on start-up; passwords are PBKDF2 hashes)
CREATE TABLE IF NOT EXISTS users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(200) NOT NULL,
  full_name     VARCHAR(100) NOT NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'ADMIN'
) ENGINE=InnoDB;

-- 2. CUSTOMERS  (same name allowed; same name + phone is not)
CREATE TABLE IF NOT EXISTS customers (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  phone         VARCHAR(10)  NOT NULL,                          -- exactly 10 digits
  email         VARCHAR(100),
  address       VARCHAR(255),
  status        VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',         -- ACTIVE | INACTIVE
  CONSTRAINT uk_customer_name_phone UNIQUE (customer_name, phone)
) ENGINE=InnoDB;

-- 3. VEHICLES
CREATE TABLE IF NOT EXISTS vehicles (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  vehicle_number VARCHAR(20)  NOT NULL UNIQUE,                  -- stored upper-case, no spaces/hyphens
  customer_id    BIGINT       NOT NULL,                         -- owner
  customer_name  VARCHAR(100) NOT NULL,                         -- copy of the owner's name (spec field)
  make           VARCHAR(50)  NOT NULL,
  model          VARCHAR(50)  NOT NULL,
  year           INT          NOT NULL,
  status         VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
  CONSTRAINT fk_vehicle_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
) ENGINE=InnoDB;

-- 4. BOOKINGS
CREATE TABLE IF NOT EXISTS bookings (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_id    BIGINT       NOT NULL,
  customer_name  VARCHAR(100) NOT NULL,
  vehicle_number VARCHAR(20)  NOT NULL,                         -- -> vehicles.vehicle_number
  service_type   VARCHAR(100) NOT NULL,
  booking_date   DATE         NOT NULL,
  status         VARCHAR(20)  NOT NULL DEFAULT 'PENDING',       -- PENDING | CONFIRMED | COMPLETED | CANCELLED
  notes          VARCHAR(500),
  CONSTRAINT fk_booking_customer FOREIGN KEY (customer_id)    REFERENCES customers(id),
  CONSTRAINT fk_booking_vehicle  FOREIGN KEY (vehicle_number) REFERENCES vehicles(vehicle_number) ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 5. TECHNICIANS  (same name allowed; same name + phone is not)
CREATE TABLE IF NOT EXISTS technicians (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(100) NOT NULL,
  specialization VARCHAR(100),
  phone          VARCHAR(10),
  availability   VARCHAR(20)  NOT NULL DEFAULT 'AVAILABLE',     -- AVAILABLE | BUSY | ON_LEAVE
  status         VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',        -- ACTIVE | INACTIVE
  CONSTRAINT uk_technician_name_phone UNIQUE (name, phone)
) ENGINE=InnoDB;

-- 1. JOB CARDS
CREATE TABLE IF NOT EXISTS job_cards (
  id                BIGINT AUTO_INCREMENT PRIMARY KEY,
  job_card_number   VARCHAR(30)   NOT NULL UNIQUE,
  customer_id       BIGINT        NOT NULL,
  customer_name     VARCHAR(100)  NOT NULL,
  vehicle_number    VARCHAR(20)   NOT NULL,
  technician_id     BIGINT        NULL,                         -- optional until a technician is allocated
  technician_name   VARCHAR(100)  NULL,
  status            VARCHAR(20)   NOT NULL DEFAULT 'OPEN',      -- OPEN | IN_PROGRESS | COMPLETED
  estimated_cost    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  issue_description VARCHAR(1000),
  created_at        DATETIME(6)   NOT NULL,
  CONSTRAINT fk_job_customer   FOREIGN KEY (customer_id)    REFERENCES customers(id),
  CONSTRAINT fk_job_vehicle    FOREIGN KEY (vehicle_number) REFERENCES vehicles(vehicle_number) ON UPDATE CASCADE,
  CONSTRAINT fk_job_technician FOREIGN KEY (technician_id)  REFERENCES technicians(id)
) ENGINE=InnoDB;
