---
title: Overview
description: Learn what Saefr Photos does and what you can evaluate in Hero Alpha.
---

Saefr Photos is an open-source photo vault that runs on your own Linux hardware. It gives individuals and households a private web gallery with direct access to their original files.

:::caution[Hero Alpha · v0.1.0-alpha]
Use a fresh database, an isolated ext4 volume, and disposable test media. Keep independent backups of irreplaceable photos.
:::

## Storage safety

Saefr checks the configured storage identity before writing media. If the expected volume or binding cannot be verified, writes stop. Read [Architecture & storage safety](/photos/docs/architecture/) to see how the API, database, and physical storage interact.

## Private by default

Accounts use HTTP-only session cookies. Requests that modify data are checked for Origin and CSRF protection, and the API limits each account to its own photos. See [Security & administration](/photos/docs/security/) for the account model.

## Evaluate the Alpha

Follow the [Linux Quickstart](/photos/docs/quickstart/) to prepare a test instance. The [Alpha limitations](/photos/docs/limitations/) cover the supported media formats and common setup problems. The [roadmap](/photos/roadmap/) shows the planned milestones.
