---
title: Alpha limitations & troubleshooting
description: Check supported media, Linux storage requirements, and common Saefr Photos Alpha setup failures.
---

## Supported in Alpha

| Area | Alpha support |
| --- | --- |
| Media | JPEG, PNG, and WebP, up to 20 MiB per file |
| Storage | Linux ext4 using the `linux-ext4-v1` profile |
| Organization | Photo upload grid and viewer |
| Uploads | Standard multipart request |
| Trash | Manual restore and permanent deletion |
| Clients | Responsive browser gallery |

The [product roadmap](https://saefr.app/roadmap/) covers EXIF timelines, albums, search, deduplication, video, native mobile, and other storage backends.

## Uploads fail after a drive disconnects

Check the mounted filesystem and confirm that the role directories and their binding markers are on the expected ext4 volume. Leave the marker files intact. A successful `/health/ready` response still leaves the media path to be verified through an authenticated upload and original read.

## The browser reports an Origin error

Use `http://localhost:5173` for the client and set `APP_ORIGIN` to that exact origin. Check that the local Vite proxy forwards API requests to the API server at `http://127.0.0.1:3000`.

## Provisioning or startup fails

Confirm the database is fresh, the migration history is complete, the configured role directories are empty, and the operator has the expected environment variables and confirmation flags. Consult the [upstream failure table](https://github.com/saefr-app/saefr-photos/blob/e252a57c3dddd44bc898d233de577d75d02837b8/docs/development/alpha-local-setup.md#exact-failure-modes) before retrying if provisioning may have partially completed.
