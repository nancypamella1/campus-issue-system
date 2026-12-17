# Campus Issue Reporting and Management System (CIRMS)

## Task 1: Problem Identification and Requirements Analysis

**Institution:** Rwanda Polytechnic – Kigali College  
**Module:** API Development (`ITLAD701`)  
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

These challenges demonstrate the need for a centralized system that improves issue reporting, assignment, monitoring, and accountability.

---

## 2. Proposed Solution

The **Campus Issue Reporting and Management System (CIRMS)** is a centralized, secure, RESTful API-based backend system developed using Node.js, Express.js, and a MySQL-compatible relational database (TiDB).

The system digitizes and standardizes how campus maintenance and IT issues are reported, categorized, assigned, tracked, and resolved.

Through structured API endpoints protected by JSON Web Token (JWT) authentication and Role-Based Access Control (RBAC):

- **Students and Staff** can register, log in, submit detailed issue reports containing category, location, and priority information, and monitor the status and update history of their own reports.
- **Administrators** can manage system users, maintain issue categories, view campus reports with pagination and filtering, and assign technicians to reported issues.
- **Technicians** can view issues assigned specifically to them, update report statuses (such as `in_progress` and `resolved`), and record technical comments that form part of the report history.

CIRMS is developed as a RESTful backend API with interactive Swagger/OpenAPI documentation available at `/api-docs`. It can support future integration with web portals, mobile applications, or administrative dashboards.

---

## 3. Project Objectives

The main objectives of CIRMS are:

1. **Streamline issue reporting:** Provide a structured API for students and staff to report campus infrastructure and IT problems with clear descriptions, locations, categories, and priority levels.
2. **Enable technician task management:** Allow technicians to view their assigned issues, update repair progress, and record resolution comments.
3. **Provide end-to-end issue tracking:** Maintain a chronological history of recorded status transitions from initial submission to resolution or closure.
4. **Centralize system administration:** Enable administrators to manage user accounts, roles, issue categories, and technician assignments.
5. **Enforce strong API security:** Protect resources using bcrypt password hashing, JWT authentication, role-based access control, input validation, parameterized SQL queries, Helmet security headers, and CORS policies.
6. **Ensure reliable, persistent records:** Store system information in a relational database with primary keys, foreign keys, unique constraints, and referential integrity.

---

## 4. Intended Users and Roles

### 4.1 Student (`student`)

- Register a new account and authenticate through login.
- View their own user profile.
- Browse available issue categories.
- Submit campus issue reports.
- View, filter, and paginate their own submitted reports.
- Edit or delete their own reports while the report is still in `pending` status.
- View the status update history of their own reports.

### 4.2 Staff (`staff`)

- Register a new account and authenticate through login.
- View their own user profile.
- Browse available issue categories.
- Submit campus issue reports, such as classroom projector or office network failures.
- View, filter, and paginate their own submitted reports.
- Edit or delete their own reports while the report is still in `pending` status.
- View the status update history of their own reports.

### 4.3 Technician (`technician`)

- Authenticate through login. Technician accounts are provisioned or promoted by an administrator.
- View their own user profile.
- View issue reports and assignments allocated specifically to them.
- Update the status of their assigned reports (for example, `assigned` → `in_progress` → `resolved`) with explanatory comments.
- View their assigned reports and recorded status history.
- Cannot manage users, manage categories, assign technicians, or access reports assigned to other technicians.

### 4.4 Administrator (`admin`)

- Authenticate through login.
- Manage user accounts, including viewing, updating details and roles, and deleting accounts, subject to system restrictions.
- Manage issue categories through create, read, update, and delete operations.
- View campus issue reports with pagination and filters.
- Assign technicians to reported issues and prevent duplicate assignments.
- Update report statuses, including `closed` or `rejected`, and view report histories.
- Monitor overall campus issue progress.

---

## 5. Functional Requirements

| ID | Module | Requirement Description |
|---|---|---|
| **FR-01** | Authentication | Students and staff shall be able to register with their full name, unique email, password, and permitted role. Public registration must not allow creating administrator or technician accounts. |
| **FR-02** | Authentication | Registered users shall be able to log in using their email and password and receive a signed JWT access token. |
| **FR-03** | Authentication | Authenticated users shall be able to retrieve their own profile through `/api/auth/profile`. |
| **FR-04** | User Management | Administrators shall be able to list all users, view a user by ID, update user details and roles, and delete user accounts. |
| **FR-05** | User Security | Users, including administrators, shall not be allowed to change their own role through the API. |
| **FR-06** | Category Management | Administrators shall be able to create, update, and delete issue categories. Authenticated users shall be able to view available categories. |
| **FR-07** | Report Submission | Students, staff, and administrators shall be able to create issue reports containing a title, description, location, category, and priority (`low`, `medium`, `high`, `critical`). |
| **FR-08** | Report Retrieval | Users shall be able to retrieve reports with pagination (`page`, `limit`) and filters (`status`, `priority`, `category_id`), according to their roles and ownership permissions. |
| **FR-09** | Report Modification | Students and staff shall only be allowed to update or delete their own reports while the report status is `pending`. |
| **FR-10** | Assignment Management | Administrators shall be able to assign a valid technician to an existing report, update eligible pending reports to `assigned`, and record the assignment and associated status update. |
| **FR-11** | Duplicate Prevention | The system shall prevent assigning the same technician to the same report more than once and prevent assigning users who do not have the technician role. |
| **FR-12** | Status Updates | Assigned technicians and administrators shall be able to update report statuses with a required status value and comment, recording the previous status, new status, responsible user, and update time. |
| **FR-13** | Audit History | Authorized users, including the report owner, assigned technician, and administrator, shall be able to retrieve the recorded status update history of a report. |
| **FR-14** | API Documentation | The system shall expose interactive OpenAPI/Swagger documentation at `/api-docs`. |
| **FR-15** | Health Check | The system shall expose a `/api/health` endpoint that verifies server availability and database connectivity for deployment monitoring. |

---

## 6. Non-Functional Requirements

| ID | Category | Requirement Description |
|---|---|---|
| **NFR-01** | Security (Passwords) | User passwords must be hashed using `bcrypt` with a salt cost factor of at least 10 before storage. Plaintext passwords must never be stored or returned in API responses. |
| **NFR-02** | Security (Authentication) | Protected endpoints must verify valid Bearer JWTs with configurable expiration through `JWT_EXPIRES_IN`. |
| **NFR-03** | Security (Authorization) | Role-based access control and resource ownership checks must be enforced server-side on protected endpoints. |
| **NFR-04** | Security (Injection and Headers) | SQL statements must use parameterized queries through `mysql2` to reduce SQL injection risks. HTTP security headers must be applied using `helmet`. |
| **NFR-05** | Validation and Error Handling | Request inputs must be validated and sanitized using `express-validator`. The API must return structured JSON error responses and appropriate HTTP status codes, including `200`, `201`, `400`, `401`, `403`, `404`, `409`, and `500`. |
| **NFR-06** | Reliability and Integrity | Database integrity must be supported through primary keys, foreign keys, `NOT NULL`, `UNIQUE`, and `ENUM` constraints, together with transactions for multi-table operations where required. |
| **NFR-07** | Performance | Report listings must implement server-side pagination and database indexes on frequently queried columns such as `user_id`, `category_id`, `status`, `priority`, and `technician_id`. |
| **NFR-08** | Maintainability | The codebase must follow a modular MVC/layered architecture using project directories such as `config`, `controllers`, `middleware`, `models`, `routes`, `utils`, and `validators`, supported by clear documentation. |
| **NFR-09** | Portability and Deployment | Environment-specific configuration, including database credentials, port, JWT secret, and CORS origins, must be externalized through environment variables and managed using `dotenv` where applicable. |

---

## 7. System Scope and Limitations

### 7.1 Scope

The CIRMS project includes:

- A RESTful backend API service developed using Node.js and Express.js.
- A MySQL-compatible relational database hosted on TiDB Cloud.
- Five database tables: `users`, `categories`, `reports`, `assignments`, and `status_updates`.
- JWT-based authentication and four-role authorization (`student`, `staff`, `technician`, and `admin`).
- User and category management.
- Report creation, retrieval, modification, and deletion according to user permissions.
- Technician assignment and duplicate assignment prevention.
- Report status updates and status history tracking.
- API validation, security middleware, and structured error handling.
- Automated tests and interactive Swagger/OpenAPI documentation.
- Public deployment of the Node.js API on Render, connected to the TiDB Cloud database.

The deployed API is accessible through its public URL, with interactive API documentation and a health-check endpoint.

**Deployment Links:**

- API Base URL: https://campus-issue-system-1jyh.onrender.com
- Swagger Documentation: https://campus-issue-system-1jyh.onrender.com/api-docs
- Health Check: https://campus-issue-system-1jyh.onrender.com/api/health

### 7.2 Limitations

- **No Graphical Frontend:** In accordance with the backend API development focus of module `ITLAD701`, this project provides backend services rather than a complete graphical web or mobile application. Clients can interact with the API through Swagger UI, Postman, or other HTTP clients.
- **No File/Image Upload Storage:** Issue reports capture structured text information, including title, description, location, category, and priority, rather than storing binary photo attachments.
- **No Real-Time Push or Email Notifications:** Status updates are stored and retrieved through REST API endpoints. The system does not currently provide external email notifications or WebSocket-based real-time notifications.
- **Testing Coverage:** Although the main report submission, assignment, and status-tracking workflow has been tested, additional access-control and edge-case testing remains part of the final verification process.

---

## 8. Conclusion

The Campus Issue Reporting and Management System provides a structured backend solution to the challenges associated with informal campus maintenance and IT issue reporting.

By centralizing report submission, technician assignment, status tracking, and administrative management, CIRMS improves traceability, accountability, and visibility of campus maintenance activities.

The system uses a secure RESTful API architecture, a MySQL-compatible relational database, and role-based access control to support the needs of students, staff, technicians, and administrators. Its deployed API and interactive documentation also provide a foundation for future web and mobile application integration.