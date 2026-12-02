---
title: Architecture & storage safety
description: Follow an upload from the SvelteKit gallery through the API to verified Linux ext4 storage.
---

## Components

| Layer | Role |
| --- | --- |
| Web client | SvelteKit and TypeScript provide the gallery, upload queue, settings, and Trash. The local development proxy forwards API requests to port 3000. |
| API | NestJS on Fastify handles session checks and photo operations under `/api/v1`. |
| PostgreSQL | Stores users, sessions, owner-scoped asset metadata, deletion receipts, and storage bindings. |
| Jobs | The project has Redis and BullMQ worker infrastructure. The local integration runbook leaves the worker stopped for this baseline. |
| Native observer | A compiled C helper inspects Linux mount and filesystem identity for the `linux-ext4-v1` profile. |

## Physical storage

A configured ext4 volume contains two bound role directories. Provisioning writes a separate `.saefr-storage.json` marker in each directory.

```text
<ext4-storage-root>/
├── originals/
│   ├── .saefr-storage.json
│   └── <asset-id>.<ext>
└── thumbnails/
    ├── .saefr-storage.json
    └── <asset-id>.jpg
```

## Upload and write ordering

1. The browser submits a multipart image with its session, Origin, and CSRF token.
2. The API validates the media and checks that the configured volume and its role bindings match.
3. The API writes the original and thumbnail before persisting the asset metadata. If metadata persistence fails, the upload path attempts to clean up the files it wrote.

An unavailable or mismatched volume blocks media writes. Test actual storage access with an authenticated upload and original read. On the integration baseline, `/health/ready` checks PostgreSQL connectivity only.

## Trash and deletion

The API uses a version precondition with `If-Match` for asset lifecycle changes that require an ETag. If another action changed the asset, refresh the asset before retrying. Trash supports restore and permanent deletion, with receipts available for tracking deletion outcomes.
