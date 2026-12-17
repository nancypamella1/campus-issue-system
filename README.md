# Campus Issue Reporting and Management System (CIRMS)

CIRMS is a RESTful Node.js and Express.js API for reporting, assigning, tracking, and resolving campus infrastructure issues. The project uses MySQL/MariaDB and supports student, staff, technician, and administrator roles.

GitHub repository: [nancypamella1/campus-issue-system](https://github.com/nancypamella1/campus-issue-system)

## Technologies

- Node.js 24
- Express.js 5
- MySQL/MariaDB
- mysql2
- bcrypt
- JSON Web Tokens
- express-validator
- Helmet
- CORS
- Swagger/OpenAPI
- Supertest

## Project Structure

```text
src/
  config/
  controllers/
  middleware/
  models/
  routes/
  utils/
  validators/
  app.js
  server.js
database/
docs/
tests/
postman/
scripts/
```

## Installation

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` with the local database credentials and a strong random JWT secret. Start MySQL/MariaDB, then run:

```powershell
npm run db:schema
npm run db:seed
npm start
```

Development mode:

```powershell
npm run dev
```

## Database Setup

See [docs/database-design.md](docs/database-design.md) and [database/README.md](database/README.md).

The configured XAMPP MariaDB database is `cirms_db`. `npm run db:schema` uses `CREATE DATABASE IF NOT EXISTS` and `CREATE TABLE IF NOT EXISTS`; it does not drop or recreate existing tables.

## First Administrator

Do not place a default administrator password in source code or the seed. Create the first local administrator by supplying secret values only on the command line:

```powershell
npm run db:create-admin -- "Administrator Name" "admin@example.com" "REPLACE_WITH_UNIQUE_STRONG_PASSWORD"
```

Replace the example values before running the command. Use a unique email and password of at least 12 characters; do not use the placeholder password literally.

## API Endpoints

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public; student or staff |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/profile` | Authenticated |

### Users

`GET /api/users`, `GET /api/users/:id`, `PUT /api/users/:id`, and `DELETE /api/users/:id` require the administrator role. A user cannot change or delete their own account role/account through these endpoints.

### Categories

All authenticated users can list and retrieve categories. Administrators can create, update, and delete categories.

### Reports

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/reports` | Student, staff, or admin |
| GET | `/api/reports` | Role-scoped |
| GET | `/api/reports/:id` | Reporter, assigned technician, or admin |
| PUT | `/api/reports/:id` | Owner while pending |
| DELETE | `/api/reports/:id` | Owner while pending |

### Assignments and History

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/assignments` | Admin |
| GET | `/api/assignments` | Admin or technician |
| GET | `/api/assignments/:id` | Admin or assigned technician |
| POST | `/api/reports/:id/status` | Assigned technician or admin |
| GET | `/api/reports/:id/history` | Owner, assigned technician, or admin |

## Authentication

Send the login token as:

```text
Authorization: Bearer <JWT>
```

Passwords are hashed with bcrypt at cost 12. JWTs expire according to `JWT_EXPIRES_IN`.

## Swagger and Postman

- Swagger UI: `http://localhost:5000/api-docs`
- Postman collection: [postman/CIRMS.postman_collection.json](postman/CIRMS.postman_collection.json)

Set the Postman `baseUrl` variable and update `token` after login.

## Testing

```powershell
npm test
```

Tests use the real configured database. They create temporary users and reports, then remove temporary users. The student report is deleted by the test.

## Deployment

CIRMS can be deployed to Render with a managed MySQL-compatible database.

1. Push the project to a private or public GitHub repository.
2. Create a Render Web Service linked to the repository.
3. Set the build command to `npm install`.
4. Set the start command to `npm start`.
5. Add `NODE_ENV=production`, `PORT=10000` or the Render-provided port value, database variables, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, and `API_BASE_URL`.
6. Generate a strong random JWT secret and store it only in Render environment settings.
7. Run `npm run db:schema` locally only against the hosted database or through an approved migration process.
8. Create the first administrator using an approved secure, offline process.
9. Verify `/api/health` and `/api-docs`.

Do not publish or configure paid external resources without explicit approval.
