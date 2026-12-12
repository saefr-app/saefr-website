# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Two independent apps share one repository:

- `apps/web` — React 19, Vite, TypeScript, React Router. Static SPA on `saefr.app`.
- `apps/docs` — Astro + Fumadocs on `docs.saefr.app`.

Design tokens are mirrored in `brand/`. Deployment is owned by Kartik; CI only builds both apps.

## Audience

Linux self-hosters, homelab operators, privacy-conscious households, and contributors assessing the Alpha.

## Product truth

Saefr Photos is a private, open-source, self-hosted photo and video management project. The current Alpha supports photo management on Linux. It verifies the identity of the configured ext4 storage before accepting writes and supports owner-scoped access, a photo gallery, image uploads, and trash.

- Landing and roadmap: `https://saefr.app`
- Documentation: `https://docs.saefr.app`
- Live demo: `https://demo.saefr.app` (owned by Kartik)

## Constraints

The Alpha is for isolated Linux evaluation with test media. Video and other future capabilities belong on the roadmap. Feature previews are illustrative; label them as examples and never present them as authentic product screenshots. Deployment is owned by Kartik and is not configured in this repository.
