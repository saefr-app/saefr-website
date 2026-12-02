---
title: Security & administration
description: Understand Alpha sessions, request validation, owner isolation, and administrator operations.
---

## Authentication and browser requests

Saefr Photos uses HTTP-only session cookies. The web client keeps the CSRF token in memory and sends it in `X-CSRF-Token` on protected write requests. The API checks the Origin against `APP_ORIGIN`.

Users can review sessions and change their password from Settings. Revoke other sessions when you want to sign out other browsers.

## Owner isolation

Library listings, thumbnails, original downloads, and Trash operations are scoped to the authenticated owner. Household members use separate accounts and have separate libraries.

## Administrator operations

Create the first administrator from a fresh database with `auth:bootstrap`. The [Linux Quickstart](/photos/docs/quickstart/) covers the shell variables and database confirmation required by the CLI. The `auth:recover` operator is available for administrator recovery from the server host. Review the [upstream runbook](https://github.com/saefr-app/saefr-photos/blob/e252a57c3dddd44bc898d233de577d75d02837b8/docs/development/alpha-local-setup.md) and confirm the account and database before using it.

Administrators can create or disable accounts in Settings → Users. Sensitive changes require the administrator’s current password. Account creation in Alpha goes through an administrator.
