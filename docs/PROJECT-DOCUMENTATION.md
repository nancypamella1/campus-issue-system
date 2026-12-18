# Campus Issue Reporting and Management System (CIRMS)

## 1. Problem Statement

Campus issues reported verbally or through informal messages can be lost, delayed, or hard to track. Reporters may not know whether an issue is being handled, while administrators lack a clear record of assignments and progress.

## 2. Proposed Solution

CIRMS provides a centralized REST API for submitting and tracking campus issues. Students and staff can create categorized reports; administrators can assign technicians; technicians can update report statuses and add progress comments. The system keeps a history of status changes for accountability.

## 3. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o{ reports : submits
    categories ||--o{ reports : classifies
    reports ||--o{ assignments : receives
    users ||--o{ assignments : technician
    users ||--o{ assignments : assigned_by
    reports ||--o{ status_updates : has
    users ||--o{ status_updates : updated_by

    users {
        int id PK
    }

    categories {
        int id PK
    }

    reports {
        int id PK
        int user_id FK
        int category_id FK
    }

    assignments {
        int id PK
        int report_id FK
        int technician_id FK
        int assigned_by FK
    }

    status_updates {
        int id PK
        int report_id FK
        int updated_by FK
    }
```

## 4. Implementation (How I Developed the System)

- **Backend:** Developed in JavaScript with Node.js 24 and Express.js 5 as a REST API.
- **Database:** TiDB Cloud, a MySQL-compatible relational database, with five tables: `users`, `categories`, `reports`, `assignments`, and `status_updates`.
- **Authentication and security:** JWT authentication, bcrypt password hashing, role-based access control, input validation, Helmet, and CORS.
- **API documentation and testing:** Swagger/OpenAPI documents and supports trying API endpoints; automated API tests use Supertest.
- **Hosting and source management:** The API is hosted on Render and uses TiDB Cloud for its database. GitHub hosts the source repository.

**Links:** [Live API](https://campus-issue-system-1jyh.onrender.com) · [Swagger documentation](https://campus-issue-system-1jyh.onrender.com/api-docs) · [GitHub repository](https://github.com/nancypamella1/campus-issue-system)
