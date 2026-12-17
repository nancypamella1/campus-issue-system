# Campus Issue Reporting and Management System (CIRMS)
## Task 1: Problem Identification and Requirements Analysis

**Institution:** Rwanda Polytechnic – Kigali College\
**Module:** API Development (`ITLAD701`)\
**Assessment Type:** Practical Project (50 Marks)

---

## 1. Problem Statement

Educational institutions such as Rwanda Polytechnic – Kigali College manage extensive physical and IT infrastructure across classrooms, lecture halls, computer laboratories, offices, and dormitories. Everyday operational issues frequently occur, including:

- Broken or malfunctioning computers and peripherals in computer laboratories.
- Damaged desks, chairs, doors, and classroom furniture.
- Internet connectivity and campus network outages.
- Faulty projectors, smart boards, and audio-visual teaching equipment.
- Electrical faults such as broken sockets, lighting failures, and power disruptions.
- General plumbing and campus facility maintenance problems.

Currently, many of these issues are reported verbally, through informal messaging, or on paper notes. This informal approach causes several operational problems:

1. **Lack of traceability:** Reports are easily forgotten or lost without an official record.
2. **Slow response times:** Maintenance administrators cannot easily prioritize urgent issues or see which technician is handling which problem.
3. **No status visibility:** Students and staff who report problems have no reliable way to check whether their issue has been assigned, is in progress, or has been resolved.
4. **Poor accountability and reporting:** Management lacks historical data on recurring campus issues, resolution times, and technician workload.

---

## 2. Proposed Solution

The **Campus Issue Reporting and Management System (CIRMS)** is a centralized, secure, RESTful API-based backend system built with Node.js, Express.js, and MySQL. It digitizes and standardizes how campus maintenance and IT issues are reported, categorized, assigned, tracked, and resolved.

Through structured API endpoints protected by JSON Web Token (JWT) authentication and Role-Based Access Control (RBAC):

- **Students and Staff** can register, log in, submit detailed issue reports (with category, location, and priority), and monitor the live status and update history of their own reports.
- **Administrators** can manage system users, maintain issue categories, view all campus reports with pagination and filtering, and assign qualified technicians to reports.
- **Technicians** can view issues assigned specifically to them, update report statuses (`in_progress`, `resolved`, etc.), and record technical comments that create an auditable history trail.

Because CIRMS is built as a pure RESTful backend API with interactive Swagger/OpenAPI documentation (`/api-docs`), it can serve any future web portal, mobile application, or administrative dashboard cleanly.

---

## 3. Project Objectives

1. **Streamline issue reporting:** Provide a fast, structured API for students and staff to report campus infrastructure and IT problems with clear descriptions, locations, categories, and priority levels.
2. **Enable technician task management:** Allow technicians to view their assigned issues, update repair progress, and log resolution notes.
3. **Provide end-to-end issue tracking:** Maintain a complete chronological history of every status transition from initial submission to resolution or closure.
4. **Centralize system administration:** Enable administrators to manage user accounts, roles, issue categories, and technician assignments.
5. **Enforce strong API security:** Protect all resources using bcrypt password hashing, JWT authentication, role-based access control, input validation, parameterized SQL queries, Helmet security headers, and CORS policies.
6. **Ensure reliable, persistent records:** Store all entities in a normalized relational MySQL database with strict referential integrity constraints.

---

## 4. Intended Users and Roles

### 4.1 Student (`student`)
- Register a new account and authenticate via login.
- View their own user profile.
- Browse available issue categories.
- Submit campus issue reports.
- View, filter, and paginate their own submitted reports.
- Edit or delete their own reports while the report is still in `pending` status.
- View the status update history of their own reports.

### 4.2 Staff (`staff`)
- Register a new account and authenticate via login.
- View their own user profile.
- Browse available issue categories.
- Submit campus issue reports (e.g., classroom projector or office network failures).
- View, filter, and paginate their own submitted reports.
- Edit or delete their own reports while the report is still in `pending` status.
- View the status update history of their own reports.

### 4.3 Technician (`technician`)
- Authenticate via login (technician accounts are provisioned or promoted by an Administrator).
- View their own user profile.
- View only the issue reports and assignments allocated to them.
- Update the status of their assigned reports (e.g., `assigned` -> `in_progress` -> `resolved`) with explanatory comments.
- View their assigned reports and the recorded status history for those reports.
- Cannot manage users, manage categories, assign technicians, or view/modify reports assigned to other technicians.

### 4.4 Administrator (`admin`)
- Authenticate via login.
- Manage all users (view, update details/roles, delete accounts, excluding changing their own role).
- Manage issue categories (create, read, update, delete).
- View all campus issue reports with pagination and filters.
- Assign technicians to reported issues and prevent duplicate assignments.
- Update report statuses (e.g., `closed` or `rejected`) and view full report histories.
- Monitor overall campus issue progress.

---

## 5. Functional Requirements

| ID | Module | Requirement Description |
|---|---|---|
| **FR-01** | Authentication | Users (`student`, `staff`) shall be able to register with full name, unique email, password, and role. Public registration must not allow creating `admin` or `technician` accounts. |
| **FR-02** | Authentication | Registered users shall be able to log in using email and password and receive a signed JWT access token. |
| **FR-03** | Authentication | Authenticated users shall be able to retrieve their own profile via `/api/auth/profile`. |
| **FR-04** | User Management | Administrators shall be able to list all users, view a user by ID, update user details/roles, and delete user accounts. |
| **FR-05** | User Security | No user (including an administrator) shall be allowed to change their own role via the API. |
| **FR-06** | Category Management | Administrators shall be able to create, update, and delete issue categories; all authenticated users shall be able to view categories. |
| **FR-07** | Report Submission | Students, staff, and administrators shall be able to create issue reports containing title, description, location, category, and priority (`low`, `medium`, `high`, `critical`). |
| **FR-08** | Report Retrieval | Users shall be able to retrieve reports with pagination (`page`, `limit`) and filters (`status`, `priority`, `category_id`), scoped strictly by role and ownership. |
| **FR-09** | Report Modification | Students and staff shall only be allowed to update or delete their own reports when the report status is `pending`. |
| **FR-10** | Assignment Management | Administrators shall be able to assign a valid technician to an existing report, automatically updating `pending` reports to `assigned` and logging a status update. |
| **FR-11** | Duplicate Prevention | The system shall prevent assigning the same technician to the same report twice and prevent assigning non-technician users. |
| **FR-12** | Status Updates | Assigned technicians and administrators shall be able to update report status with a mandatory status value and comment, recording `previous_status`, `new_status`, and `updated_by`. |
| **FR-13** | Audit History | Authorized users (report owner, assigned technician, or admin) shall be able to retrieve the chronological status update history of a report. |
| **FR-14** | API Documentation | The system shall expose interactive OpenAPI/Swagger documentation at `/api-docs`. |
| **FR-15** | Health Check | The system shall expose a `/api/health` endpoint verifying server and database connectivity for deployment monitoring. |

---

## 6. Non-Functional Requirements

| ID | Category | Requirement Description |
|---|---|---|
| **NFR-01** | Security (Passwords) | User passwords must be hashed using `bcrypt` with a salt cost factor of at least 10 before storage; plaintext passwords must never be stored or returned in API responses. |
| **NFR-02** | Security (Authentication) | Protected endpoints must verify a valid Bearer JWT with configurable expiration (`JWT_EXPIRES_IN`). |
| **NFR-03** | Security (Authorization) | Role-based access control and resource ownership checks must be enforced server-side on every protected endpoint. |
| **NFR-04** | Security (Injection & Headers) | All SQL statements must use parameterized queries via `mysql2` to prevent SQL injection; HTTP security headers must be applied via `helmet`. |
| **NFR-05** | Validation & Error Handling | All request inputs must be validated and sanitized using `express-validator`, returning structured JSON error responses and standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). |
| **NFR-06** | Reliability & Integrity | Relational integrity must be enforced at the database level using primary keys, foreign keys, `NOT NULL`, `UNIQUE`, and `ENUM` constraints, plus transactions for multi-table writes. |
| **NFR-07** | Performance | Report listings must implement server-side pagination and database indexes on frequently queried columns (`user_id`, `category_id`, `status`, `priority`, `technician_id`). |
| **NFR-08** | Maintainability | The codebase must follow a modular MVC/layered architecture using the project directories (`config`, `controllers`, `middleware`, `models`, `routes`, `utils`, `validators`) with clear documentation. |
| **NFR-09** | Portability & Deployment | All environment-specific configuration (database credentials, port, JWT secret, CORS origins) must be externalized to environment variables via `dotenv`. |

---

## 7. System Scope and Limitations

### 7.1 Scope
- RESTful backend API service built with Node.js and Express.js.
- MySQL relational database with five normalized tables (`users`, `categories`, `reports`, `assignments`, `status_updates`).
- JWT-based authentication and four-role authorization (`student`, `staff`, `technician`, `admin`).
- API capabilities for user and category management, report creation/retrieval/update/deletion, technician assignment, status updates, and status history. Not every workflow has been manually or automatically tested.
- Automated test suite, Postman collection, Swagger UI (`/api-docs`), and deployment documentation and preparation. Render is a proposed target; public deployment has not been completed.

### 7.2 Limitations
- **No Graphical Frontend:** In accordance with module `ITLAD701` requirements, this project focuses exclusively on backend API development; clients interact via Postman, Swagger UI, or automated HTTP clients.
- **No File/Image Upload Storage:** Issue reports capture structured text metadata (`title`, `description`, `location`, `priority`) rather than binary photo attachments.
- **No Real-Time Push/Email Notifications:** Status updates are persisted and queried via REST endpoints rather than dispatched via external SMTP or WebSocket services.
