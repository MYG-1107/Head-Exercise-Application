# BK — isolated backup and feature workspace

Baseline date: 2026-12-28  
Source branch: `main`  
Source commit: `ed6d38c72c2c4ef181d91178035a9991ca0310e9`

## Purpose

This directory is a complete copy of the production website/application source as it existed at the baseline commit above. It exists so future feature work can be developed and reviewed separately without editing the live website files at the repository root.

## Non-negotiable isolation rules

1. Keep the live application files at the repository root unchanged.
2. Make all new feature work, experiments, backend prototypes, and related changes inside `BK/` only.
3. Do not move, rename, delete, or edit root-level production files as part of BK feature work.
4. Open pull requests for this work against `backup/feature-work`, never against `main`.
5. Do not merge experimental BK work into `main`. A production release must be a separate, explicitly reviewed promotion after tests and manual browser/device checks pass.
6. Do not put credentials, API keys, personal data, camera frames, or user activity records in the repository.

## Deployment boundary

GitHub Pages currently serves the repository root from `main`. The `BK/` directory is only a source backup/workspace and is not the production entry point. The existing `index.html`, assets, and application files remain at their original root paths. Work on the `backup/feature-work` branch is not published by the current Pages configuration.

## Application architecture baseline

The original project is a static, browser-based PWA. Its README documents local-first browser storage and no application server/account database. Any future server/backend prototype must be designed and tested under this isolated directory and must not change the production app's data flow or privacy behavior until separately approved.

## Included snapshot

The source files below this directory (excluding this guide) mirror the tracked production tree from the baseline commit. Their contents are copied by Git blob reference, not regenerated.
