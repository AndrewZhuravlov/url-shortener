# URL Shortener API

REST API for registration/login and short-link management built with NestJS, TypeScript, TypeORM, and PostgreSQL.

## Docker First (recommended)

This project is ready to run fully in Docker first:

```bash
docker compose up --build -d
```

API will be available at `http://localhost:3001`.

Stop containers:

```bash
docker compose down
```

See logs:

```bash
docker compose logs -f api
```

## Features

- `POST /auth/register` registers a user.
- `POST /auth/login` returns a JWT token.
- `POST /links` creates a short link (auth required).
- `GET /links` lists current user links with pagination and search (auth required).
- `GET /links/:code` redirects to original URL (public).

## Tech stack

- NestJS 11, TypeScript
- TypeORM + PostgreSQL
- `nestjs-pino` structured logging
- Vitest + Testcontainers (for e2e)

## Prerequisites

- Node.js 20+
- Docker (for local Postgres and e2e test container)

## Environment variables

Copy `.env.example` to `.env` and adjust values:

```bash
cp .env.example .env
```

Required variables:

- `NODE_ENV`
- `PORT`
- `DB_HOST`
- `DB_PORT`
- `DB_USERNAME`
- `DB_PASSWORD`
- `DB_DATABASE`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `LOG_LEVEL`
- `BCRYPT_ROUNDS`
- `LINK_CODE_ALPHABET`
- `LINK_CODE_LENGTH`
- `LINK_CODE_MAX_ATTEMPTS`
- `LINK_BASE_URL`

## Run locally (without Docker for API)

Install dependencies:

```bash
npm install
```

Start Postgres only:

```bash
npm run up:deps
```

Start API in dev mode:

```bash
npm run start:dev
```

API default base URL: `http://localhost:3000`

## Test commands

```bash
# unit tests
npm run test

# e2e tests
npm run test:e2e
```

## Postman and system design docs

- Postman collection: `docs/url-shortener.postman_collection.json`
- Ideal architecture + Mermaid diagrams: `docs/ideal-system-design.md`

## API quick examples

## Where to put auth token

For protected endpoints (`POST /links`, `GET /links`), send JWT in the `Authorization` header:

```text
Authorization: Bearer <YOUR_ACCESS_TOKEN>
```

- In `curl`, use: `-H "Authorization: Bearer <TOKEN>"`
- In Postman, open request -> Authorization tab -> Type: `Bearer Token` -> paste token from `POST /auth/login`.

Register:

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"user@example.com\",\"password\":\"StrongPassw0rd!\"}"
```

Login:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"user@example.com\",\"password\":\"StrongPassw0rd!\"}"
```

Create link:

```bash
curl -X POST http://localhost:3000/links \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d "{\"originalUrl\":\"https://example.com/some/path\"}"
```

List links (search + pagination):

```bash
curl "http://localhost:3000/links?offset=0&limit=20&search=example" \
  -H "Authorization: Bearer <TOKEN>"
```

Redirect:

```bash
curl -i http://localhost:3000/links/<CODE>
```
