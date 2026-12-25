# Real estate website: core build

## Run
1. Install Docker.
2. `cp .env.example .env` and set a password.
3. `docker compose up --build`
4. Open http://localhost:5173 (API: http://localhost:8080/api/projects).

## Included
React + TypeScript site, one Spring Boot 3 API, MySQL, four sample projects,
filters, property details, site-visit enquiries with duplicate protection.

## Admin
Open `/admin` and sign in with the administrator account. On the first backend
startup, the configured `ADMIN_USERNAME` and `ADMIN_PASSWORD` values (or local
defaults in `backend/src/main/resources/application.yml`) create a row in the
`admin_accounts` table. The password is stored as a BCrypt hash. After that,
authentication reads the account from MySQL; changing environment variables
does not overwrite an existing database account. Admin API requests use HTTP
Basic authentication. Use a private password and HTTPS before exposing the
site outside local development.

## Assumptions
Prices in rupees; 10-digit Indian mobile numbers; sample names, places and
remote Unsplash photos are placeholders. The map link searches by location.
The dev server is for local use only.
