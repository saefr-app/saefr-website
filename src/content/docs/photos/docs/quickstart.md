---
title: Linux Quickstart
description: Set up a fresh Saefr Photos Alpha instance on an isolated Linux ext4 volume.
---

This guide covers a **fresh Hero Alpha evaluation**. Follow the upstream [Alpha local setup runbook](https://github.com/saefr-app/saefr-photos/blob/e252a57c3dddd44bc898d233de577d75d02837b8/docs/development/alpha-local-setup.md) for complete operator environment variables, exact preflight checks, and failure recovery.

:::caution[Use a disposable test environment]
Use a new PostgreSQL database and empty storage directories on a verified ext4 volume. Keep existing Saefr databases, storage directories, and personal media out of this procedure.
:::

## Prerequisites

- Linux with a mounted **ext4** filesystem and empty `originals` and `thumbnails` directories.
- Node.js 24, npm, Docker Compose, a C compiler, Linux UAPI headers, and an interactive terminal.
- A fresh PostgreSQL 18 database. The repository Compose file can start PostgreSQL and Redis.

## 1. Clone and configure

```bash
git clone --branch integration https://github.com/saefr-app/saefr-photos.git
cd saefr-photos
git checkout --detach e252a57c3dddd44bc898d233de577d75d02837b8
cp .env.example .env
chmod 600 .env
```

Edit the root `.env` with a fresh `POSTGRES_DB` such as `saefr_alpha`, the matching database username and password, and `SAEFR_REDIS_PASSWORD`. Set `STORAGE_ROOT` to your isolated ext4 directory and `APP_ORIGIN=http://localhost:5173` for the web development proxy. Leave the three storage binding IDs empty until provisioning generates them.

Verify both storage role directories are empty and that `findmnt -T` reports `ext4` for the configured storage root. Follow the upstream runbook if you need to create the role directories or reuse an existing PostgreSQL service with a separate test database.

## 2. Start PostgreSQL and Redis

```bash
docker compose up -d
docker compose ps
cd server
npm ci
```

The current Alpha baseline starts Redis through Compose. The API itself does not use Redis in this milestone. Leave the worker stopped.

## 3. Migrate, provision, and bootstrap

The operator commands read dedicated environment variables from your shell. Export the `MIGRATION_POSTGRES_*`, `STORAGE_OPERATOR_POSTGRES_*`, and `AUTH_ADMIN_POSTGRES_*` settings from the runbook using your fresh database's connection values. Set `STORAGE_OPERATOR_ROOT` to the same absolute path as `STORAGE_ROOT`.

```bash
npm run db:migrate -- --confirm-database=saefr_alpha
npm run db:status

npm run storage:provision-fresh -- \
  --confirm-database=saefr_alpha \
  --confirm-root="$STORAGE_OPERATOR_ROOT"
```

Match every `--confirm-database` value to the database you configured. After provisioning succeeds, copy the returned IDs into the root `.env` as `STORAGE_ID`, `STORAGE_ORIGINALS_BINDING_ID`, and `STORAGE_THUMBNAILS_BINDING_ID`. Set both role profiles to `linux-ext4-v1`. Leave the generated `.saefr-storage.json` markers in place.

```bash
npm run auth:bootstrap -- --confirm-database=saefr_alpha --username=admin
```

Enter the new administrator password when prompted.

## 4. Start the API and web gallery

Run the API from `server/`.

```bash
npm run start:dev
```

Check database connectivity on the default API port.

```bash
curl -fsS http://127.0.0.1:3000/health/ready
```

From the repository root in another terminal, start the web gallery.

```bash
cd web
npm ci
npm run dev
```

Open [the local web gallery](http://localhost:5173), sign in as the administrator, upload a disposable JPEG, PNG, or WebP, and open the original. A successful readiness response only verifies the database connection. The authenticated upload and read verify the media path end to end.

## 5. Stop the test instance

Stop both development servers with Ctrl+C. Run `docker compose stop` from the repository root to preserve the Compose volumes. See [Alpha limitations & troubleshooting](/photos/docs/limitations/) if the API or gallery fails to start.
