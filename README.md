# Vehicle Service Centre - Job Card Management (full website)

```
backend/    Spring Boot 3 + MySQL REST API   (http://localhost:8080/api)
frontend/   Angular 22 + Bootstrap web app    (http://localhost:4200)
```

## Run it
**1. Backend** (JDK 17+, Maven, MySQL 8 running)
```bash
cd backend
export DB_USER=root DB_PASS=yourpassword      # PowerShell: $env:DB_USER="root"; $env:DB_PASS="..."
mvn spring-boot:run
```
The `service_centre` database and all tables are created on first start and filled with a few demo rows.
**Used an earlier version before?** Run `backend/sql/reset-database.sql` in MySQL once first (it drops the old database; the tables changed).

**2. Frontend**
```bash
cd frontend
npm install
npm start
```
Open http://localhost:4200 and sign in with **admin / admin123** (change it with `ADMIN_PASS` before the first backend start).

## How it works
- **Login:** every page needs a signed-in user. The backend creates the first account (admin / admin123) on first start, stores passwords hashed, and returns a token that the web app sends with each request. A rejected or expired token sends you back to the login page.
- **Phone numbers:** exactly 10 digits (the field only accepts digits, and the backend checks it too). Technician phone is optional.
- **Same names allowed:** customers and technicians are identified by their `id`. Two people can be called "Ravi Kumar" if their phone numbers differ (same name + same phone is rejected). Dropdowns show the phone number so you can tell them apart, and vehicles/bookings/job cards are linked by id.
- **Field names** follow `DB.pdf` (jobCardNumber, customerName, vehicleNumber, technicianName, estimatedCost, ...). The only additions are `customerId` / `technicianId` (needed because names are no longer unique) and the `users` table.

| Spec entity | Table | Spec fields |
|---|---|---|
| JOB CARDS | `job_cards` | id, jobCardNumber, customerName, vehicleNumber, technicianName, status (OPEN/IN_PROGRESS/COMPLETED), estimatedCost, issueDescription, createdAt |
| CUSTOMERS | `customers` | id, customerName, phone, email, address, status |
| VEHICLES | `vehicles` | id, vehicleNumber, customerName, make, model, year, status |
| BOOKINGS | `bookings` | id, customerName, vehicleNumber, serviceType, bookingDate, status, notes |
| TECHNICIANS | `technicians` | id, name, specialization, phone, availability (AVAILABLE/BUSY/ON_LEAVE), status |
| DASHBOARD | (computed) `GET /api/dashboard` | the 8 counters + recentJobCards |

More detail: `backend/README.md`, `backend/docs/ER-diagram.md`.
