# Service Centre Job Card - Frontend (Angular)

Angular standalone components + Bootstrap 5. Talks to the Spring Boot API at `http://localhost:8080/api`
(change `API_BASE` in `src/app/core/api.ts`).

```bash
npm install
npm start        # http://localhost:4200
npm test         # unit tests (vitest)
npm run build
```

Sign in with the account the backend created (default admin / admin123). The session token is kept in the browser's local storage; a 401 from the API signs you out.

Pages: Dashboard, Customers, Vehicles, Bookings, Technicians, Job Cards. Every page loads, creates, edits and deletes
through the API; backend validation messages are shown in a red banner. Models in `src/app/core/models` use the
field names of the FDS field list.
