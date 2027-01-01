# AutoSphere Motors

A full-stack used car marketplace: browse and filter listings, sign up with email or OAuth, and manage your own listings.

## Tech stack

- **Frontend:** React 18, React Router, Axios
- **Backend:** Java 17, Spring Boot 3, Spring Data JPA
- **Database:** MySQL 8
- **Auth:** BCrypt password hashing, HMAC-signed tokens, Google / GitHub / Facebook OAuth
- **Tooling:** Docker Compose, GitHub Actions, Jest, JUnit, Postman

## Architecture

```mermaid
flowchart LR
  B[React app] -->|REST + Bearer token| A[Spring Boot API]
  A --> D[(MySQL)]
  A -->|verify sign-in| O[OAuth providers]
```

## Run with Docker

```bash
docker compose up --build
```

Open http://localhost:3000. Demo account: `dennis@example.com` / `password123`.

OAuth is optional. To enable it, add the client IDs and secrets to a `.env` file next to `docker-compose.yml` (variable names are listed in the compose file).

## Run without Docker

Needs Node 22, JDK 17 and a local MySQL.

```bash
cp .env.example .env
cp backend/autosphere-api/.env.example backend/autosphere-api/.env
npm install
npm run dev
```

## Tests

```bash
npm test -- --watchAll=false   # frontend
npm run test:backend           # backend
```

## Search and pagination

`GET /cars` filters in the database. Add `page` (from 1) and `size` (max 50) to get one page; the total is in the `X-Total-Count` header.

## Security notes

- Only the owner can edit or delete a listing; the server sets the seller ID itself.
- OAuth sign-in links to an existing account only when the email is treated as verified.

## Known limitations

- Email addresses are not verified at registration.
- User profiles (including email and phone) are publicly readable.
- Listing images are stored as base64 in the database, which makes list responses large.
