# CIRMS Presentation and Defence Guide

## 1. Introduction
The Campus Issue Reporting and Management System is a backend REST API that replaces informal verbal and paper reporting with a structured, traceable system.

## 2. Problem
Verbal reporting makes issues easy to forget, does not show who is responsible, and provides no reliable history.

## 3. Solution
Students and staff submit reports. Administrators categorize and assign them. Technicians update assigned work and history is retained.

## 4. Roles
- Student: submit and manage own pending reports.
- Staff: submit and manage own pending reports.
- Technician: view and update assigned reports.
- Administrator: manage users, categories, assignments, all reports, and history.

## 5. Technologies
Node.js executes JavaScript. Express provides routing and middleware. MySQL stores normalized records. mysql2 executes parameterized SQL. JWT authenticates users. bcrypt hashes passwords. Swagger documents APIs.

## 6. Database
The database has users, categories, reports, assignments, and status_updates. Foreign keys enforce relationships. UNIQUE constraints prevent duplicate values. ENUM values restrict priorities and statuses.

## 7. API Architecture
Requests pass through Express middleware, routes, validators, controllers, and models. Models use parameterized SQL. Centralized middleware converts errors into consistent JSON.

## 8. Authentication and Authorization
Login verifies bcrypt password hashes and returns a signed JWT. Protected routes verify the bearer token. Role middleware checks the signed role claim. Ownership checks prevent users from accessing records that do not belong to them.

## 9. Security
Passwords are hashed with bcrypt cost 12. mysql2 placeholders prevent SQL injection. Helmet applies HTTP security headers. CORS controls browser origins. Environment variables keep secrets out of source code.

## 10. Testing and Documentation
The Swagger UI is at `/api-docs`. The Postman collection was used to manually test the health check, login and profile, categories, report listing and retrieval, report history, assignment listing, and administrator user listing.

Manually verified workflows include administrator account creation, technician account promotion, assigning technician 11 to report 6 (assignment 1), and the technician changing the report status from `assigned` to `in_progress` with a comment. Retrieving the report history returned two status transitions with the responsible users and comments.

The latest automated test result is **9 passed, 0 failed**. The Supertest suite covers core health, authentication, authorization, report, and validation paths; it does not cover every endpoint or workflow.

## 11. Deployment
Render is the proposed backend host, but public deployment has not yet been completed. The hosted database must use MySQL-compatible technology. Environment variables will be configured in Render without committing secrets.

## 12. Lecturer Questions

1. **What problem does the project solve?** It provides traceable digital reporting instead of informal verbal reports.
2. **Why is a REST API suitable?** REST provides standardized HTTP operations for any future web or mobile client.
3. **What is Node.js?** A JavaScript runtime for running server applications.
4. **Why Express.js?** It provides routes and middleware for building APIs quickly and cleanly.
5. **Why MySQL?** It is a relational database suited to linked users, reports, assignments, and history.
6. **What is normalization?** Organizing data to reduce duplication and preserve consistent relationships.
7. **What are primary keys?** Unique identifiers for each table row.
8. **What are foreign keys?** Columns that reference another table's primary key.
9. **Why is email unique?** It prevents duplicate accounts and provides a reliable login identifier.
10. **What is bcrypt?** A password hashing library that securely derives a stored hash from a password.
11. **Why hash passwords?** Plain passwords must never be stored or exposed.
12. **What is JWT?** A signed token carrying authenticated user identity and role claims.
13. **How is JWT sent?** In the Authorization header using `Bearer <token>`.
14. **How does token expiration work?** The server rejects tokens after `JWT_EXPIRES_IN`.
15. **What is RBAC?** Role-Based Access Control limits actions by user role.
16. **How is ownership enforced?** Controllers compare the report owner with the JWT user ID.
17. **How is SQL injection prevented?** SQL uses `?` placeholders and mysql2 supplies values safely.
18. **What does Helmet do?** It adds recommended security headers.
19. **What does CORS do?** It controls which web origins may call the API.
20. **What status is used for success?** 200 for success and 201 for resource creation.
21. **What status means unauthorized?** 401 when authentication is missing or invalid.
22. **What status means forbidden?** 403 when a valid user lacks permission.
23. **What status means not found?** 404 for missing resources.
24. **What status means duplicate data?** 409 for conflicts such as duplicate emails or assignments.
25. **What is pagination?** Server-side splitting of large result sets using page and limit.
26. **What is a transaction?** A group of database operations that either commit together or roll back together.
27. **Why use transactions for assignments?** Assignment and status changes should succeed or fail together.
28. **Why use Swagger?** It gives interactive, current endpoint documentation.
29. **Why use Postman?** It allows manual HTTP testing and demonstrations.
30. **What remains for deployment?** Provision the hosted database, configure external environment variables, and complete deployment; no public deployment has been completed yet.

## Important Code Sections

- `src/app.js`: creates middleware and mounts route groups.
- `src/middleware/auth.js`: verifies JWTs and roles.
- `src/middleware/validation.js`: converts express-validator failures into JSON.
- `src/controllers/authController.js`: performs registration and login.
- `src/controllers/reportController.js`: enforces report ownership and pending-state changes.
- `src/controllers/assignmentController.js`: validates technician roles and creates assignments transactionally.
- `src/controllers/statusController.js`: records transitions and audit comments.
- `src/config/database.js`: creates the mysql2 connection pool.
