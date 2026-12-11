const VALID_SOURCE_TYPES = new Set(['official', 'aggregator']);
const VALID_POST_TYPES = new Set([
  'government',
  'private',
  'apprenticeship',
  'internship',
  'defence',
  'teaching',
  'bank',
  'railway',
  'police',
  'other'
]);
const VALID_LEVELS = new Set(['central', 'state', 'private']);
const VALID_MODES = new Set(['online', 'offline', 'both']);
const VALID_STATUSES = new Set(['open', 'closing_soon', 'expired', 'upcoming']);
const VALID_CONFIDENCE = new Set(['structured', 'needs_manual_review']);

const OFFICIAL_SUFFIXES = ['.gov.in', '.nic.in', '.gov', '.res.in'];
const STATUTORY_DOMAINS = new Set([
  'ibps.in',
  'sbi.co.in',
  'rbi.org.in',
  'nabard.org',
  'nta.ac.in',
  'agnipathvayu.cdac.in',
  'agniveernavy.cdac.in'
]);

export function isOfficialDomain(urlStr) {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    if (OFFICIAL_SUFFIXES.some((s) => host.endsWith(s))) return true;
    for (const d of STATUTORY_DOMAINS) {
      if (host === d || host.endsWith(`.${d}`)) return true;
    }
    return false;
  } catch {
    return false;
  }
}

function isIsoDate(val) {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

/**
 * Validates a normalized job record against data/jobs.schema.json contract.
 * Returns { valid: true } or { valid: false, errors: string[] }.
 */
export function validateJobRecord(job) {
  const errors = [];
  if (!job || typeof job !== 'object') {
    return { valid: false, errors: ['Job must be an object'] };
  }
  if (!job.id || typeof job.id !== 'string' || !/^[a-z0-9_-]{4,100}$/.test(job.id)) {
    errors.push('Invalid id format (lowercase alphanumeric/underscore/hyphen, min 4 chars)');
  }
  if (!job.title || typeof job.title.en !== 'string' || job.title.en.trim().length < 3) {
    errors.push('Missing title.en');
  }
  if (!job.organisation || typeof job.organisation !== 'string') errors.push('Missing organisation');
  if (!job.department || typeof job.department !== 'string') errors.push('Missing department');
  if (!job.source_site || typeof job.source_site !== 'string') errors.push('Missing source_site');
  if (!VALID_SOURCE_TYPES.has(job.source_type)) errors.push('Invalid source_type');
  if (!VALID_POST_TYPES.has(job.post_type)) errors.push('Invalid post_type');
  if (!VALID_LEVELS.has(job.level)) errors.push('Invalid level');
  if (!Array.isArray(job.job_location_states) || job.job_location_states.length === 0) {
    errors.push('Missing job_location_states array');
  }
  if (!VALID_MODES.has(job.application_mode)) errors.push('Invalid application_mode');
  if (!job.application_fee || typeof job.application_fee !== 'object') errors.push('Missing application_fee');
  if (!job.salary_or_pay_level || typeof job.salary_or_pay_level.text_en !== 'string') {
    errors.push('Missing salary_or_pay_level.text_en');
  }

  for (const field of ['official_notification_url', 'official_apply_url', 'source_page_url']) {
    try {
      new URL(job[field]);
    } catch {
      errors.push(`Invalid URL in ${field}`);
    }
  }

  if (job.last_date !== null && job.last_date !== undefined && !isIsoDate(job.last_date)) {
    errors.push('last_date must be YYYY-MM-DD or null');
  }
  if (!job.last_verified_at || typeof job.last_verified_at !== 'string') {
    errors.push('Missing last_verified_at');
  }
  if (!VALID_STATUSES.has(job.status)) errors.push('Invalid status');
  if (!job.eligibility || !VALID_CONFIDENCE.has(job.eligibility.eligibility_confidence)) {
    errors.push('Missing or invalid eligibility.eligibility_confidence');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Recomputes lifecycle status ('open', 'closing_soon' <= 7d, 'expired', 'upcoming') relative to todayIso.
 */
export function normaliseLifecycleStatus(job, todayIso) {
  if (job.last_date && isIsoDate(job.last_date)) {
    const todayMs = Date.parse(`${todayIso}T00:00:00Z`);
    const lastMs = Date.parse(`${job.last_date}T00:00:00Z`);
    const daysLeft = Math.round((lastMs - todayMs) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) return 'expired';
    if (daysLeft <= 7) return 'closing_soon';
  }
  if (job.application_start && isIsoDate(job.application_start)) {
    if (job.application_start > todayIso) return 'upcoming';
  }
  return job.status === 'expired' ? 'expired' : 'open';
}

function dedupeKey(job) {
  const org = (job.organisation ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const notif = (job.notification_number ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (notif && org) return `${org}::notif::${notif}`;
  const title = (job.title?.en ?? '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 48);
  const last = job.last_date ?? 'none';
  return `${org}::title::${title}::${last}`;
}

function rankJobRichness(job) {
  let score = 0;
  if (job.source_type === 'official') score += 100;
  if (job.eligibility?.eligibility_confidence === 'structured') score += 50;
  if (job.title?.hi) score += 10;
  if (job.vacancies != null) score += 5;
  if (isOfficialDomain(job.official_notification_url)) score += 20;
  return score;
}

/**
 * Deduplicates multi-source postings while retaining the richest official/structured record.
 */
export function deduplicateJobs(jobs) {
  const byKey = new Map();
  const byId = new Set();

  for (const job of jobs) {
    const k = dedupeKey(job);
    const existing = byKey.get(k);
    if (!existing) {
      let uniqueId = job.id;
      let counter = 2;
      while (byId.has(uniqueId)) {
        uniqueId = `${job.id}_${counter++}`;
      }
      byId.add(uniqueId);
      byKey.set(k, { ...job, id: uniqueId });
    } else if (rankJobRichness(job) > rankJobRichness(existing)) {
      byKey.set(k, { ...job, id: existing.id });
    }
  }
  return Array.from(byKey.values());
}

/**
 * Merges scraped + manual jobs, applies schema validation, lifecycle status updates,
 * deduplication, and partitions expired jobs into the archive array.
 */
export function mergeAndPartitionFeed({
  scrapedJobs = [],
  existingJobs = [],
  existingArchive = [],
  manualJobs = [],
  todayIso
}) {
  const quarantined = [];
  const validCandidates = [];

  // Manual jobs take precedence for identical IDs; existing baseline preserves curated structured rules
  const ordered = [...manualJobs, ...scrapedJobs, ...existingJobs];
  for (const raw of ordered) {
    const status = normaliseLifecycleStatus(raw, todayIso);
    const updated = { ...raw, status };
    const check = validateJobRecord(updated);
    if (!check.valid) {
      quarantined.push({ id: raw?.id ?? 'unknown', errors: check.errors });
      continue;
    }
    validCandidates.push(updated);
  }

  const dedupedAll = deduplicateJobs(validCandidates);
  const activeJobs = [];
  const newlyExpired = [];

  for (const job of dedupedAll) {
    if (job.status === 'expired') {
      newlyExpired.push(job);
    } else {
      activeJobs.push(job);
    }
  }

  const archiveCombined = deduplicateJobs([...newlyExpired, ...existingArchive]);
  return {
    activeJobs,
    archivedJobs: archiveCombined,
    quarantined,
    newlyExpiredCount: newlyExpired.length
  };
}
