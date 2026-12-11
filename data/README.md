# YojanaMitra Jobs Data & Ingestion Pipeline Maintenance Guide

## Overview
YojanaMitra runs 100% statically on GitHub Pages (`https://vivek-kr-yadav01.github.io/YojnaMitra/`).
All eligibility matching happens on the citizen's device in `localStorage` without sending profile data to any server.
A daily GitHub Actions workflow (`/.github/workflows/ingest-jobs.yml`) refreshes `/data/jobs.json` and `/data/jobs-archive.json`.

## Data Files
- `data/jobs.schema.json` — JSON Schema (draft 2020-12) validating every job object.
- `data/jobs.json` — Active (`open`, `closing_soon`, `upcoming`) personalised job notifications synced into `web/public/data/jobs.json`.
- `data/jobs-archive.json` — Expired jobs automatically archived once `last_date < today`.
- `data/manual-jobs.json` — Hand-curated jobs (priority override during merges; useful when a portal blocks automated crawlers or releases structured rules only inside scanned PDFs).
- `data/source-health.json` & `data/failing-sources.json` — Per-adapter health & streak tracker (opens a GitHub Issue automatically after 3 consecutive failures).

## Enabling GitHub Actions Permissions (One-Time Repo Setup)
1. Go to **GitHub Repo → Settings → Actions → General → Workflow permissions**.
2. Select **Read and write permissions** and save (needed so the workflow can commit `data/jobs*.json`, open failure alert issues, and push `web/dist` to `gh-pages`).
3. Ensure **Settings → Pages → Build and deployment → Source** is set to **Deploy from a branch → `gh-pages` (`/ root`)**.
4. You can run an immediate refresh anytime via **Actions → Daily Govt Job Feed Ingestion & Pages Deploy → Run workflow**.

## Adding More States / Boards
Edit `scripts/ingest/config/states.json`:
- Set `"enabled": true` for existing templates (`rpsc`, `mppsc`, `mpsc`, `dsssb`, `tnpsc`, `kpsc_ka`), or append another state commission/police board JSON object.

## Running Ingestion Locally
```bash
# Run unit tests for validator, lifecycle status, deduplication, and parser
node --test scripts/ingest/ingest.test.mjs

# Dry-run lifecycle archiving & manual merge without network calls
node scripts/ingest/run.mjs --dry-run

# Run full polite crawl (respects robots.txt, 1.5s delay, caches HTTP responses for 6h)
node scripts/ingest/run.mjs
```
