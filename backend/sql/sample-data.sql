-- Optional demo rows. The backend already seeds these on first start when the tables are empty
-- (set SEED_DEMO_DATA=false to turn that off). Run this only against EMPTY tables.
-- Note the two customers called "Ravi Kumar": same name, different phone, different id.
-- (The sign-in account is not here - the backend creates it itself, with a hashed password.)
USE service_centre;

INSERT INTO customers (id, customer_name, phone, email, address, status) VALUES
 (1, 'Ravi Kumar',     '9876543210', 'ravi@example.com',   'Indiranagar, Bengaluru', 'ACTIVE'),
 (2, 'Ravi Kumar',     '9123409876', 'ravi.k@example.com', 'Koramangala, Bengaluru', 'ACTIVE'),
 (3, 'Anita Sharma',   '9123456780', 'anita@example.com',  'Whitefield, Bengaluru',  'ACTIVE'),
 (4, 'Mohammed Irfan', '9988776655', 'irfan@example.com',  'Jayanagar, Bengaluru',   'ACTIVE');

INSERT INTO vehicles (vehicle_number, customer_id, customer_name, make, model, year, status) VALUES
 ('KA01AB1234', 1, 'Ravi Kumar',     'Maruti',  'Swift', 2019, 'ACTIVE'),
 ('KA02CD5678', 2, 'Ravi Kumar',     'Tata',    'Nexon', 2022, 'ACTIVE'),
 ('KA05MN4321', 3, 'Anita Sharma',   'Hyundai', 'Creta', 2021, 'ACTIVE'),
 ('KA03XY9876', 4, 'Mohammed Irfan', 'Honda',   'City',  2018, 'ACTIVE');

INSERT INTO technicians (id, name, specialization, phone, availability, status) VALUES
 (1, 'Suresh Gowda', 'Engine',       '9000011111', 'BUSY',      'ACTIVE'),
 (2, 'Prakash Rao',  'Electrical',   '9000022222', 'AVAILABLE', 'ACTIVE'),
 (3, 'Lakshmi Nair', 'Body & Paint', '9000033333', 'AVAILABLE', 'ACTIVE');

INSERT INTO bookings (customer_id, customer_name, vehicle_number, service_type, booking_date, status, notes) VALUES
 (1, 'Ravi Kumar',     'KA01AB1234', 'Periodic Service', DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'CONFIRMED', 'Engine noise at idle'),
 (2, 'Ravi Kumar',     'KA02CD5678', 'Wheel Alignment',  DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'PENDING',   'Steering pulls to the left'),
 (3, 'Anita Sharma',   'KA05MN4321', 'Brake Service',    DATE_ADD(CURDATE(), INTERVAL 4 DAY), 'PENDING',   'Brake pads worn'),
 (4, 'Mohammed Irfan', 'KA03XY9876', 'AC Repair',        DATE_ADD(CURDATE(), INTERVAL 5 DAY), 'PENDING',   'AC not cooling');

INSERT INTO job_cards (job_card_number, customer_id, customer_name, vehicle_number, technician_id, technician_name, status, estimated_cost, issue_description, created_at) VALUES
 ('JC-SAMPLE-0001', 1, 'Ravi Kumar',     'KA01AB1234', 1,    'Suresh Gowda', 'IN_PROGRESS', 4500.00, 'Engine noise at idle, full service',  NOW(6)),
 ('JC-SAMPLE-0002', 3, 'Anita Sharma',   'KA05MN4321', 2,    'Prakash Rao',  'OPEN',        2200.00, 'Brake pad replacement',               NOW(6)),
 ('JC-SAMPLE-0003', 4, 'Mohammed Irfan', 'KA03XY9876', 3,    'Lakshmi Nair', 'COMPLETED',   6800.00, 'AC gas refill and compressor check',  NOW(6)),
 ('JC-SAMPLE-0004', 2, 'Ravi Kumar',     'KA02CD5678', NULL, NULL,           'OPEN',        1500.00, 'Wheel alignment and balancing',       NOW(6));
