import fs from 'node:fs/promises';
import path from 'node:path';
import { mergeAndPartitionFeed } from './core/schemaValidator.mjs';
import * as upsc from './adapters/upsc.mjs';
import * as ncs from './adapters/ncs.mjs';
import * as employmentNews from './adapters/employmentNews.mjs';
import * as ssc from './adapters/ssc.mjs';
import * as nta from './adapters/nta.mjs';
import * as rozgarMela from './adapters/rozgarMela.mjs';
import * as pmInternship from './adapters/pmInternship.mjs';
import * as apprenticeshipIndia from './adapters/apprenticeshipIndia.mjs';
import * as ibps from './adapters/ibps.mjs';
import * as sbi from './adapters/sbi.mjs';
import * as rbi from './adapters/rbi.mjs';
import * as nabard from './adapters/nabard.mjs';
import * as rrb from './adapters/rrb.mjs';
import * as indiaPost from './adapters/indiaPost.mjs';
import * as army from './adapters/army.mjs';
import * as navy from './adapters/navy.mjs';
import * as airForce from './adapters/airForce.mjs';
import * as drdo from './adapters/drdo.mjs';
import * as isro from './adapters/isro.mjs';
import { fetchAllEnabledStateBoards } from './adapters/statePsc.mjs';
import { fetchDiscoveryOnlyOfficialLinks } from './adapters/aggregators.mjs';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data');
const WEB_DATA_DIR = path.join(ROOT, 'web', 'public', 'data');

const SINGLE_ADAPTERS = [
  upsc,
  ncs,
  employmentNews,
  ssc,
  nta,
  rozgarMela,
  pmInternship,
  apprenticeshipIndia,
  ibps,
  sbi,
  rbi,
  nabard,
  rrb,
  indiaPost,
  army,
  navy,
  airForce,
  drdo,
  isro
];

async function readJsonSafe(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export async function runIngestion({ dryRunNetwork = false, filterSource = null } = {}) {
  const nowIso = new Date().toISOString();
  const todayIso = nowIso.slice(0, 10);

  const existingFeed = await readJsonSafe(path.join(DATA_DIR, 'jobs.json'), { jobs: [] });
  const existingArchive = await readJsonSafe(path.join(DATA_DIR, 'jobs-archive.json'), { archived_jobs: [] });
  const manualData = await readJsonSafe(path.join(DATA_DIR, 'manual-jobs.json'), { jobs: [] });
  const health = await readJsonSafe(path.join(DATA_DIR, 'source-health.json'), { sources: {} });

  const results = [];
  const scrapedJobs = [];

  if (!dryRunNetwork) {
    for (const mod of SINGLE_ADAPTERS) {
      if (filterSource && mod.SOURCE_META.id !== filterSource) continue;
      try {
        const r = await mod.fetchJobs(nowIso);
        results.push(r);
        if (r.ok && r.jobs.length > 0) scrapedJobs.push(...r.jobs);
      } catch (err) {
        results.push({
          sourceId: mod.SOURCE_META.id,
          ok: false,
          blocked: false,
          error: err instanceof Error ? err.message : String(err),
          jobs: []
        });
      }
    }

    if (!filterSource || filterSource === 'states') {
      const stateResults = await fetchAllEnabledStateBoards(nowIso);
      for (const r of stateResults) {
        results.push(r);
        if (r.ok && r.jobs.length > 0) scrapedJobs.push(...r.jobs);
      }
    }

    if (!filterSource || filterSource === 'aggregators') {
      const aggResults = await fetchDiscoveryOnlyOfficialLinks(nowIso);
      for (const r of aggResults) {
        results.push(r);
        if (r.ok && r.jobs.length > 0) scrapedJobs.push(...r.jobs);
      }
    }
  }

  // Update consecutive failure counters & manual-entry report
  const manualEntryNeeded = [];
  const failingThreeInRow = [];

  for (const r of results) {
    const prev = health.sources[r.sourceId] ?? { consecutiveFailures: 0, lastSuccessAt: null };
    if (r.ok) {
      health.sources[r.sourceId] = {
        consecutiveFailures: 0,
        lastSuccessAt: nowIso,
        lastStatus: 'ok',
        lastError: null
      };
    } else {
      const fails = (prev.consecutiveFailures ?? 0) + 1;
      health.sources[r.sourceId] = {
        consecutiveFailures: fails,
        lastSuccessAt: prev.lastSuccessAt ?? null,
        lastStatus: r.blocked ? 'blocked_manual_entry' : 'error',
        lastError: r.error
      };
      if (r.blocked || fails >= 1) {
        manualEntryNeeded.push({ sourceId: r.sourceId, blocked: r.blocked, error: r.error, consecutiveFailures: fails });
      }
      if (fails >= 3) {
        failingThreeInRow.push({ sourceId: r.sourceId, error: r.error, consecutiveFailures: fails });
      }
    }
  }

  const existingIds = new Set((existingFeed.jobs ?? []).map((j) => j.id));
  const merged = mergeAndPartitionFeed({
    scrapedJobs,
    existingJobs: existingFeed.jobs ?? [],
    existingArchive: existingArchive.archived_jobs ?? [],
    manualJobs: manualData.jobs ?? [],
    todayIso
  });

  const newlyAdded = merged.activeJobs.filter((j) => !existingIds.has(j.id));

  const nextFeed = {
    generated_at: nowIso,
    schema_version: '1.0',
    sources_checked: results.length || existingFeed.sources_checked || SINGLE_ADAPTERS.length,
    total_jobs: merged.activeJobs.length,
    jobs: merged.activeJobs
  };

  const nextArchive = {
    generated_at: nowIso,
    schema_version: '1.0',
    total_archived: merged.archivedJobs.length,
    archived_jobs: merged.archivedJobs
  };

  await fs.writeFile(path.join(DATA_DIR, 'jobs.json'), JSON.stringify(nextFeed, null, 2) + '\n', 'utf8');
  await fs.writeFile(path.join(DATA_DIR, 'jobs-archive.json'), JSON.stringify(nextArchive, null, 2) + '\n', 'utf8');
  await fs.writeFile(path.join(DATA_DIR, 'source-health.json'), JSON.stringify({ updated_at: nowIso, sources: health.sources }, null, 2) + '\n', 'utf8');
  await fs.writeFile(
    path.join(DATA_DIR, 'failing-sources.json'),
    JSON.stringify({ updated_at: nowIso, failing_three_runs: failingThreeInRow, manual_entry_needed: manualEntryNeeded }, null, 2) + '\n',
    'utf8'
  );

  // Keep web/public/data synced for static Vite build
  await fs.mkdir(WEB_DATA_DIR, { recursive: true });
  await fs.copyFile(path.join(DATA_DIR, 'jobs.json'), path.join(WEB_DATA_DIR, 'jobs.json'));
  await fs.copyFile(path.join(DATA_DIR, 'jobs-archive.json'), path.join(WEB_DATA_DIR, 'jobs-archive.json'));

  const summaryMd = [
    `## YojanaMitra Job Ingestion Summary (${nowIso})`,
    `- **Active jobs:** ${merged.activeJobs.length}`,
    `- **New / newly surfaced:** ${newlyAdded.length}`,
    `- **Newly expired (moved to archive):** ${merged.newlyExpiredCount}`,
    `- **Quarantined invalid records:** ${merged.quarantined.length}`,
    `- **Sources checked:** ${results.length}`,
    `- **Sources needing manual entry / blocked / failed:** ${manualEntryNeeded.length}`,
    ...(manualEntryNeeded.length > 0
      ? [
          '',
          '### Sources Needing Manual Entry',
          ...manualEntryNeeded.map((m) => `- \`${m.sourceId}\`: ${m.error} (streak: ${m.consecutiveFailures})`)
        ]
      : [])
  ].join('\n');

  if (process.env.GITHUB_STEP_SUMMARY) {
    await fs.appendFile(process.env.GITHUB_STEP_SUMMARY, summaryMd + '\n', 'utf8');
  }

  return {
    summaryMd,
    activeCount: merged.activeJobs.length,
    newlyAddedCount: newlyAdded.length,
    expiredCount: merged.newlyExpiredCount,
    quarantinedCount: merged.quarantined.length,
    results,
    failingThreeInRow
  };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('run.mjs')) {
  const args = process.argv.slice(2);
  const dryRunNetwork = args.includes('--dry-run');
  const sourceArg = args.find((a) => a.startsWith('--source='))?.split('=')[1] ?? null;
  runIngestion({ dryRunNetwork, filterSource: sourceArg })
    .then((res) => {
      console.log(res.summaryMd);
    })
    .catch((err) => {
      console.error('Ingestion pipeline failed:', err);
      process.exitCode = 1;
    });
}
