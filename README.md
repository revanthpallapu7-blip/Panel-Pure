# Panel Pure Dashboard

A responsive operations dashboard for Panel Pure, built with Next.js and deployed through Vercel Git integration.

## Modules
- Overview and operating KPIs
- Leads and client records
- Work scheduling with calendar, upcoming jobs, and job history
- Site inspections
- Quotation tracker (tracking only; no quotation generation)
- Contracts, operations, finance, tasks, and reports
- Settings and team assignments

## Persistence and access
- Records are stored in a private Vercel Blob store under `dashboard-v2/database.json`.
- The app uses the existing Vercel project variables `BLOB_READ_WRITE_TOKEN`, `ADMIN_PASSWORD`, and `AUTH_SECRET`.
- Authentication is server-side with a signed, HTTP-only session cookie.
- Never commit real environment variables or tokens.

## Local development
1. Install dependencies with `npm install`.
2. Configure the three environment variables listed above in `.env.local`.
3. Run `npm run dev`.

The brand mark in the sidebar is a temporary placeholder and can be replaced with the final Panel Pure logo without changing the application structure.