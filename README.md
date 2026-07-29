[![CI](https://github.com/chamodani-amanda/medifind/actions/workflows/ci.yml/badge.svg)](https://github.com/chamodani-amanda/medifind/actions/workflows/ci.yml)

# MediFind

Human-centred medicine availability and pharmacy locator web app. Search for
a medicine by brand or generic name, see which nearby pharmacies have it in
stock, and reserve it ahead of time — built around Nielsen's usability
heuristics and accessibility for elderly, low-technical-skill, and
accessibility-needs users. See `CLAUDE.md` for full architecture notes,
`HCI_TRACEABILITY.md` for the heuristic-to-code mapping, and
`WCAG_CONTRAST_AUDIT.md` / `EMPTY_STATES_AUDIT.md` for the accessibility
audits.

## Stack

- **Client**: React + Vite, Tailwind CSS v4, i18next (English/Sinhala/Tamil)
- **Server**: Node.js + Express + PostgreSQL (`pg`, no ORM)

## Local setup

```bash
# 1. Create a local Postgres database
createdb medifind

# 2. Configure the server
cp server/.env.example server/.env
# edit server/.env if your DATABASE_URL differs from the default

# 3. Install everything and start both apps
npm run install:all
npm run dev
```

The client runs at `http://localhost:5173`, the API at
`http://localhost:4000`. Schema and seed data are applied automatically on
server boot. See `CLAUDE.md` for seeded demo accounts.

## CI

Every push and pull request to `main` runs `.github/workflows/ci.yml`:
client lint + production build, and a server syntax check. Both jobs run in
parallel.
