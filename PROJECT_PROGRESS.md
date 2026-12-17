# CIRMS Project Progress

## Status
Core API, database setup, API documentation, Postman collection, and project guides are implemented. Local manual testing has verified the administrator and technician workflows described below. The API has not been publicly deployed.

## Completed
- Requirements analysis for Tasks 1, 2, 3, 4, 5, 7, and 8; the lecturer's numbering skips Task 6.
- MySQL/MariaDB schema for users, categories, reports, assignments, and status history; six safe categories seeded.
- Express API with authentication, JWT, bcrypt, role checks, validation, ownership checks, parameterized SQL, Helmet, CORS, and centralized errors.
- Authentication, user, category, report, assignment, status/history, and health endpoints.
- Swagger UI at `/api-docs`; request-body documentation covers registration, login, report creation and updates, user updates, technician assignments, and report status updates.
- Postman collection, README, database design/ER diagram, and presentation guide.
- Administrator account created: CIRMS Administrator (user ID 10, role `admin`).
- Technician account created and promoted: CIRMS Technician (user ID 11, role `technician`).
- Report 6 assigned to technician 11; assignment ID 1.
- Technician status update verified: report 6 changed from `assigned` to `in_progress` with a comment.
- Report history verified: two status transitions were returned, each with the responsible user and comment.

## Database and Runtime
- XAMPP MariaDB 10.4.32 was verified reachable; `cirms_db` and all five tables were created without dropping existing data.
- Seed script inserted six categories.
- The `.env` file exists and is git-ignored; secret values were not included in this document.

## Tests
Latest `npm test`: **9 passed, 0 failed**.

Automated coverage includes health, registration and duplicate registration, valid/invalid login, authentication requirement, public role restriction, report create/read/update/delete, invalid report ID, and denial of a student-only attempt to use the admin users endpoint. It does not yet cover every workflow.

Postman manual testing successfully covered:
- Health check.
- Login and profile.
- Category listing.
- Report listing and retrieval.
- Report history.
- Assignment listing.
- User listing with administrator authentication.

The report update request returned `409 Conflict` because report 6 was no longer pending. This is expected application behavior, not an application failure.

## Current Issues and Limitations
- No public deployment has been completed.
- No Git commit or remote repository has been confirmed.
- Automated tests do not yet cover all assignment, technician status/history, category CRUD, and user CRUD workflows.
- The Postman collection uses example IDs; update them to IDs from the active database when using another database.

## Exact Next Steps
1. Start or restart the local API with `npm start`; check `http://localhost:5000/api/health` and open `http://localhost:5000/api-docs` before a demonstration.
2. Prepare the final presentation and demonstration using the verified account and report IDs; keep account credentials and JWTs private.
3. Add focused automated tests for assignment, technician authorization, status/history, category CRUD, and user management.
4. Confirm the Git repository and remote, then commit the project while excluding `.env`.
5. Before deployment, provision/configure a managed MySQL-compatible database, set production environment variables, deploy to Render, and verify the hosted health and API endpoints.
