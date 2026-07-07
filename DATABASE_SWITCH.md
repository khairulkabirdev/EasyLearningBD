# Database Switch Guide: SQLite to PostgreSQL

This application is currently configured to use **SQLite** (via local `prisma/dev.db`) for lightweight, zero-configuration local development.

When you are ready to switch to a production-ready **PostgreSQL** database, follow these simple steps.

---

## Step 1: Update the Prisma Schema

Open `prisma/schema.prisma` and update the `datasource db` block at the top:

```prisma
// prisma/schema.prisma

// 1. Change the provider to "postgresql"
// 2. Change the url to load from env("DATABASE_URL")
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ... your models remain identical!
```

---

## Step 2: Configure your Environment Variable

Update your `.env` file (or set your hosting platform's environment variables) with your PostgreSQL connection string:

```env
# .env
DATABASE_URL="postgresql://username:password@localhost:5432/my_database?schema=public"
```

---

## Step 3: Synchronize and Regenerate the Client

Run the following commands in your terminal to apply the schema to your PostgreSQL instance and regenerate the Prisma Client:

```bash
# Push the schema definitions to your new PostgreSQL database
npx prisma db push

# Regenerate the TypeScript Prisma Client
npx prisma generate
```

---

## Supported Relational Databases
Prisma allows you to transition to other relational databases with the same ease. Simply change the `provider` in `prisma/schema.prisma` to one of the following:
* **PostgreSQL:** `provider = "postgresql"`
* **MySQL:** `provider = "mysql"`
* **SQL Server:** `provider = "sqlserver"`
* **CockroachDB:** `provider = "cockroachdb"`
