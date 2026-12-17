# Database Setup

The schema uses MariaDB/MySQL 10.4+ compatible SQL and does not drop databases or tables.

1. Start MySQL/MariaDB in XAMPP.
2. Configure `.env`.
3. Run `npm run db:schema`.
4. Run `npm run db:seed`.
5. Create the first administrator interactively from the command line:
   `npm run db:create-admin -- "Administrator Name" "admin@example.com" "REPLACE_WITH_UNIQUE_STRONG_PASSWORD"`

Replace the example values before running the command. Do not use the placeholder password literally.

The seed script inserts categories only. It does not create predictable accounts or passwords.

## TiDB Cloud Setup

The TiDB scripts target an existing database named `cirms_db`. They select it
with `USE cirms_db;`; they do not create the database. Create it first if it
does not already exist, using an account authorized to create databases.

Configure the application with the connection details shown by TiDB Cloud:

```text
DB_HOST=<TiDB Cloud host>
DB_PORT=<TiDB Cloud port>
DB_USER=<TiDB Cloud database user>
DB_PASSWORD=<store as a protected secret>
DB_NAME=cirms_db
DB_SSL=true
DB_SSL_CA_PATH=<path to the required CA certificate in PEM format>
```

Public TiDB Cloud connections require TLS. Obtain the CA certificate specified
by the connection instructions for your cluster, and ensure the application
process can read it. The CIRMS MySQL connection uses this certificate to verify
the TiDB server and does not disable certificate verification. Keep the CA file
out of the repository; for hosted deployment, provide it through a protected
file mechanism and set `DB_SSL_CA_PATH` to its runtime path. For local MariaDB,
keep `DB_SSL=false`; a CA path is then not required.

### Import the TiDB Scripts

1. Confirm the target database is `cirms_db` and back up any existing data
   before applying changes.
2. Connect using TiDB Cloud's connection details and a MySQL-compatible client
   or SQL editor configured for TLS with server-certificate verification and
   the cluster's required CA certificate.
3. Authenticate through the client's secure prompt or protected credential
   mechanism. Do not put database passwords in SQL files, shell commands,
   command history, or this repository.
4. Execute `database/tidb-schema.sql` first, then execute
   `database/tidb-seed.sql`. The schema uses `CREATE TABLE IF NOT EXISTS`, and
   the seed uses `INSERT IGNORE`; review existing data before rerunning either
   script.
5. Verify the five tables exist and the expected category rows are present
   before starting the API.

Do not use `npm run db:schema` or `npm run db:seed` for a TiDB Cloud connection
with TLS: the current `scripts/run-sql.js` helper does not configure TLS or load
the CA certificate, and those commands use the standard MariaDB/MySQL SQL
files.
