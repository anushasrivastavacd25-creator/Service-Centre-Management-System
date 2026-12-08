-- Use this ONCE if you already ran an earlier version of this project.
-- The tables changed (customers/technicians are now keyed by id, job cards/bookings/vehicles reference ids,
-- phone is exactly 10 digits, new users table), and the app never alters existing tables, so the simplest
-- upgrade is to drop the database and let the backend rebuild it (with fresh demo data + the sign-in account).
-- THIS DELETES ALL DATA in service_centre - export anything you need first.
DROP DATABASE IF EXISTS service_centre;
-- Now start the backend again (mvn spring-boot:run): it recreates every table and the demo data.
