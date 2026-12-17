# CIRMS Database Design

## Purpose

The CIRMS relational database stores user accounts and roles, the categories used
to classify campus issues, submitted reports, technician assignments, and
report status history. Its primary and foreign keys connect these records and
help prevent orphaned references.

The standard schema in `database/schema.sql` creates and selects `cirms_db`,
uses `utf8mb4_unicode_ci`, and specifies InnoDB. The TiDB-specific copy in
`database/tidb-schema.sql` selects the existing `cirms_db`; its table columns
and constraints match the standard schema.

## Tables

`NOT NULL` columns are required. Primary keys are unique and not nullable.
`AUTO_INCREMENT` indicates generated identifiers.

### `users`

Stores account identity, authentication hash, role, and timestamps.

| Column | Type | Nullability and constraints |
|---|---|---|
| `id` | `INT UNSIGNED` | PK, `AUTO_INCREMENT`, `NOT NULL` |
| `full_name` | `VARCHAR(150)` | `NOT NULL` |
| `email` | `VARCHAR(190)` | `NOT NULL`, unique (`uq_users_email`) |
| `password` | `VARCHAR(255)` | `NOT NULL` |
| `role` | `ENUM('student','staff','technician','admin')` | `NOT NULL`, default `student` |
| `created_at` | `TIMESTAMP` | `NOT NULL`, default `CURRENT_TIMESTAMP` |
| `updated_at` | `TIMESTAMP` | `NOT NULL`, default `CURRENT_TIMESTAMP`, updates to current timestamp when the row changes |

Additional index: `idx_users_role` on `role`.

### `categories`

Stores the issue categories available to classify reports.

| Column | Type | Nullability and constraints |
|---|---|---|
| `id` | `INT UNSIGNED` | PK, `AUTO_INCREMENT`, `NOT NULL` |
| `name` | `VARCHAR(100)` | `NOT NULL`, unique (`uq_categories_name`) |
| `description` | `VARCHAR(500)` | Nullable |
| `created_at` | `TIMESTAMP` | `NOT NULL`, default `CURRENT_TIMESTAMP` |

### `reports`

Stores each submitted issue, its reporter and category references, descriptive
fields, priority, current status, and timestamps.

| Column | Type | Nullability and constraints |
|---|---|---|
| `id` | `INT UNSIGNED` | PK, `AUTO_INCREMENT`, `NOT NULL` |
| `user_id` | `INT UNSIGNED` | FK to `users.id`, `NOT NULL` |
| `category_id` | `INT UNSIGNED` | FK to `categories.id`, `NOT NULL` |
| `title` | `VARCHAR(180)` | `NOT NULL` |
| `description` | `TEXT` | `NOT NULL` |
| `location` | `VARCHAR(180)` | `NOT NULL` |
| `priority` | `ENUM('low','medium','high','critical')` | `NOT NULL`, default `medium` |
| `status` | `ENUM('pending','assigned','in_progress','resolved','closed','rejected')` | `NOT NULL`, default `pending` |
| `created_at` | `TIMESTAMP` | `NOT NULL`, default `CURRENT_TIMESTAMP` |
| `updated_at` | `TIMESTAMP` | `NOT NULL`, default `CURRENT_TIMESTAMP`, updates to current timestamp when the row changes |

Foreign keys:

- `fk_reports_user`: `user_id` references `users.id` with `ON DELETE CASCADE`.
- `fk_reports_category`: `category_id` references `categories.id` with `ON DELETE RESTRICT`.

Additional indexes: `idx_reports_user` on `user_id`,
`idx_reports_category` on `category_id`, `idx_reports_status` on `status`, and
`idx_reports_priority` on `priority`.

### `assignments`

Records the association between a report and a technician, along with the user
who created the assignment.

| Column | Type | Nullability and constraints |
|---|---|---|
| `id` | `INT UNSIGNED` | PK, `AUTO_INCREMENT`, `NOT NULL` |
| `report_id` | `INT UNSIGNED` | FK to `reports.id`, `NOT NULL` |
| `technician_id` | `INT UNSIGNED` | FK to `users.id`, `NOT NULL` |
| `assigned_by` | `INT UNSIGNED` | FK to `users.id`, `NOT NULL` |
| `assigned_at` | `TIMESTAMP` | `NOT NULL`, default `CURRENT_TIMESTAMP` |

Foreign keys:

- `fk_assignments_report`: `report_id` references `reports.id` with
  `ON DELETE CASCADE`.
- `fk_assignments_technician`: `technician_id` references `users.id` with
  `ON DELETE RESTRICT`.
- `fk_assignments_admin`: `assigned_by` references `users.id` with
  `ON DELETE RESTRICT`.

The pair (`report_id`, `technician_id`) is unique (`uq_assignment`), so one
technician cannot be assigned to the same report more than once. `report_id`
alone is not unique, so a report can have assignments to multiple technicians.
Additional index: `idx_assignment_technician` on `technician_id`.

### `status_updates`

Stores each recorded status change, including the previous and new status,
comment, responsible user, and time.

| Column | Type | Nullability and constraints |
|---|---|---|
| `id` | `INT UNSIGNED` | PK, `AUTO_INCREMENT`, `NOT NULL` |
| `report_id` | `INT UNSIGNED` | FK to `reports.id`, `NOT NULL` |
| `updated_by` | `INT UNSIGNED` | FK to `users.id`, `NOT NULL` |
| `previous_status` | `VARCHAR(20)` | `NOT NULL` |
| `new_status` | `VARCHAR(20)` | `NOT NULL` |
| `comment` | `VARCHAR(1000)` | `NOT NULL` |
| `updated_at` | `TIMESTAMP` | `NOT NULL`, default `CURRENT_TIMESTAMP` |

Foreign keys:

- `fk_status_report`: `report_id` references `reports.id` with
  `ON DELETE CASCADE`.
- `fk_status_user`: `updated_by` references `users.id` with
  `ON DELETE RESTRICT`.

Additional indexes: `idx_status_report` on `report_id` and
`idx_status_updated_by` on `updated_by`. The status history values are
`VARCHAR(20)` in this table; unlike `reports.status`, they are not declared as
an `ENUM` by the schema.

## Relationships and Cardinality

The notation `one-to-many` describes the maximum number of child records for
one parent. A child row must reference exactly one parent because each foreign
key column is `NOT NULL`; a parent may have no related child rows.

| Parent | Child and FK | Cardinality | Meaning |
|---|---|---|---|
| `users` | `reports.user_id` | One-to-many | A user may submit zero or many reports; each report has one reporter. |
| `categories` | `reports.category_id` | One-to-many | A category may classify zero or many reports; each report has one category. |
| `reports` | `assignments.report_id` | One-to-many | A report may have zero or many assignment records; each assignment belongs to one report. |
| `users` | `assignments.technician_id` | One-to-many | A user may be referenced as technician on zero or many assignments. |
| `users` | `assignments.assigned_by` | One-to-many | A user may create zero or many assignment records. |
| `reports` | `status_updates.report_id` | One-to-many | A report may have zero or many status updates; each update belongs to one report. |
| `users` | `status_updates.updated_by` | One-to-many | A user may be recorded as responsible for zero or many status updates. |

There are no one-to-one relationships declared in these schemas. The two
assignment relationships to `users` represent distinct roles in the record:
the technician and the user who assigned that technician. The foreign keys
ensure these references point to users, but do not by themselves enforce that
the referenced users have a particular `role`.

## Workflow Support

1. A report is stored in `reports` with required references to its submitting
   user and category. Its initial database defaults are `pending` status and
   `medium` priority when those values are omitted.
2. An assignment is stored in `assignments`, referencing the report, technician
   user, assigning user, and assignment time. The unique report-technician pair
   prevents duplicate assignments of the same technician to the same report.
3. A status change can be represented by updating the report's current
   `reports.status` and recording the prior and new values, comment, responsible
   user, and time in `status_updates`.

The schema defines the data structures and referential constraints for these
steps. It does not itself enforce status-transition rules, ensure that
`technician_id` has the technician role, or make status history append-only;
those behaviors require application-level logic.

## Entity-Relationship Diagram

```mermaid
erDiagram
  USERS ||--o{ REPORTS : submits
  CATEGORIES ||--o{ REPORTS : classifies
  REPORTS ||--o{ ASSIGNMENTS : has
  USERS ||--o{ ASSIGNMENTS : assigned_technician
  USERS ||--o{ ASSIGNMENTS : assigned_by
  REPORTS ||--o{ STATUS_UPDATES : records
  USERS ||--o{ STATUS_UPDATES : updates

  USERS {
    int id PK "UNSIGNED, AUTO_INCREMENT, NOT NULL"
    varchar full_name "VARCHAR(150), NOT NULL"
    varchar email UK "VARCHAR(190), NOT NULL"
    varchar password "VARCHAR(255), NOT NULL"
    enum role "NOT NULL; student, staff, technician, admin"
    timestamp created_at "NOT NULL; DEFAULT CURRENT_TIMESTAMP"
    timestamp updated_at "NOT NULL; DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
  }

  CATEGORIES {
    int id PK "UNSIGNED, AUTO_INCREMENT, NOT NULL"
    varchar name UK "VARCHAR(100), NOT NULL"
    varchar description "VARCHAR(500), NULL"
    timestamp created_at "NOT NULL; DEFAULT CURRENT_TIMESTAMP"
  }

  REPORTS {
    int id PK "UNSIGNED, AUTO_INCREMENT, NOT NULL"
    int user_id FK "UNSIGNED, NOT NULL; REFERENCES USERS.id"
    int category_id FK "UNSIGNED, NOT NULL; REFERENCES CATEGORIES.id"
    varchar title "VARCHAR(180), NOT NULL"
    text description "NOT NULL"
    varchar location "VARCHAR(180), NOT NULL"
    enum priority "NOT NULL; low, medium, high, critical; DEFAULT medium"
    enum status "NOT NULL; pending, assigned, in_progress, resolved, closed, rejected; DEFAULT pending"
    timestamp created_at "NOT NULL; DEFAULT CURRENT_TIMESTAMP"
    timestamp updated_at "NOT NULL; DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
  }

  ASSIGNMENTS {
    int id PK "UNSIGNED, AUTO_INCREMENT, NOT NULL"
    int report_id FK "UNSIGNED, NOT NULL; REFERENCES REPORTS.id"
    int technician_id FK "UNSIGNED, NOT NULL; REFERENCES USERS.id"
    int assigned_by FK "UNSIGNED, NOT NULL; REFERENCES USERS.id"
    timestamp assigned_at "NOT NULL; DEFAULT CURRENT_TIMESTAMP"
  }

  STATUS_UPDATES {
    int id PK "UNSIGNED, AUTO_INCREMENT, NOT NULL"
    int report_id FK "UNSIGNED, NOT NULL; REFERENCES REPORTS.id"
    int updated_by FK "UNSIGNED, NOT NULL; REFERENCES USERS.id"
    varchar previous_status "VARCHAR(20), NOT NULL"
    varchar new_status "VARCHAR(20), NOT NULL"
    varchar comment "VARCHAR(1000), NOT NULL"
    timestamp updated_at "NOT NULL; DEFAULT CURRENT_TIMESTAMP"
  }
```

The `ASSIGNMENTS` entity has a unique constraint on (`report_id`,
`technician_id`), as described above; the relationship diagram does not depict
that composite constraint as a separate entity or column.
