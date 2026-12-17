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
