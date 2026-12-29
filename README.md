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
- Production data and staff photos are stored in a private Vercel Blob store.
- `BLOB_READ_WRITE_TOKEN`, `ADMIN_PASSWORD`, and `AUTH_SECRET` must be Vercel Secret variables scoped to Production.
- Authentication is server-side with signed, HTTP-only, Secure-in-production, SameSite=Strict session cookies.
- The employee portal requires `EMPLOYEE_PASSWORDS_JSON` as a Vercel Secret. It must be a JSON object mapping each exact team-member name to a different strong password, for example: `{"Worker 1":"replace-with-unique-password","Worker 2":"replace-with-another-unique-password"}`.
- The old shared `EMPLOYEE_PASSWORD` variable is no longer used. Employee sign-in remains disabled until individual passwords are configured.
- Keep Production secrets out of Preview and Development. Use separate credentials and a separate Blob store if preview testing is needed.
- Never commit real environment variables or tokens.

## Local development
1. Install dependencies with `npm install`.
2. Configure `BLOB_READ_WRITE_TOKEN`, `ADMIN_PASSWORD`, and a random `AUTH_SECRET` of at least 32 characters in `.env.local`. Set `EMPLOYEE_PASSWORDS_JSON` only when testing the employee portal.
3. Run `npm run dev`.

The brand mark in the sidebar is a temporary placeholder and can be replaced with the final Panel Pure logo without changing the application structure.