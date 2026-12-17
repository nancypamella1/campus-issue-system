# CIRMS Database Design

## Relational Tables

### users
Stores authentication and role information. `email` is unique. Roles are constrained to student, staff, technician, or admin.

### categories
Stores issue categories. Category names are unique, and reports reference categories with a restricted delete rule.

### reports
Stores reports and ownership. It references both `users` and `categories`. Status and priority use ENUM constraints. User, category, status, and priority indexes support filtering.

### assignments
Links reports to technicians and records the assigning administrator. The report-technician pair is unique, preventing duplicate assignments.

### status_updates
Creates an append-only audit trail of status changes. It stores the previous status, new status, updater, comment, and timestamp.

## Relationships

- One user may submit many reports.
- One category may classify many reports.
- One report belongs to one reporter and one category.
- One report may have many technician assignments.
- One technician may receive many assignments.
- One administrator creates assignment records.
- One report may have many status update records.
- One user may create many status update records.

## ER Diagram

```mermaid
erDiagram
  USERS ||--o{ REPORTS : submits
  CATEGORIES ||--o{ REPORTS : classifies
  USERS ||--o{ ASSIGNMENTS : assigned_as_technician
  USERS ||--o{ ASSIGNMENTS : assigns
  REPORTS ||--o{ ASSIGNMENTS : has
  REPORTS ||--o{ STATUS_UPDATES : has_history
  USERS ||--o{ STATUS_UPDATES : creates

  USERS {
    int id PK
    varchar full_name
    varchar email UK
    varchar password
    enum role
    timestamp created_at
    timestamp updated_at
  }
  CATEGORIES {
    int id PK
    varchar name UK
    varchar description
    timestamp created_at
  }
  REPORTS {
    int id PK
    int user_id FK
    int category_id FK
    varchar title
    text description
    varchar location
    enum priority
    enum status
    timestamp created_at
    timestamp updated_at
  }
  ASSIGNMENTS {
    int id PK
    int report_id FK
    int technician_id FK
    int assigned_by FK
    timestamp assigned_at
  }
  STATUS_UPDATES {
    int id PK
    int report_id FK
    int updated_by FK
    varchar previous_status
    varchar new_status
    varchar comment
    timestamp updated_at
  }
```

## Integrity and Normalization

Foreign keys prevent orphaned related records. Unique constraints prevent duplicate emails, category names, and technician-report assignments. The schema separates report data, assignments, and history rather than storing repeated assignment history in reports. Multi-table assignment and status operations use transactions.
