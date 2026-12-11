import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deduplicateJobs,
  isOfficialDomain,
  mergeAndPartitionFeed,
  normaliseLifecycleStatus,
  validateJobRecord
} from './core/schemaValidator.mjs';
import { parseUpscActiveExamsHtml } from './adapters/upsc.mjs';

function sampleJob(overrides = {}) {
  return {
    id: 'test_job_001',
    notification_number: 'NOTIF-01/2027',
    title: { en: 'Sample Central Service Recruitment 2027' },
    organisation: 'Staff Selection Commission',
    department: 'DoPT',
    source_site: 'ssc.gov.in',
    source_type: 'official',
    post_type: 'government',
    level: 'central',
    vacancies: 150,
    job_location_states: ['all_india'],
    notification_date: '2026-12-01',
    application_start: '2026-12-05',
    last_date: '2027-02-20',
    application_mode: 'online',
    application_fee: { general: 100, sc: 0 },
    salary_or_pay_level: { text_en: 'Pay Level 7' },
    official_notification_url: 'https://ssc.gov.in/notice.pdf',
    official_apply_url: 'https://ssc.gov.in/apply',
    source_page_url: 'https://ssc.gov.in',
    last_verified_at: '2026-12-12T00:00:00Z',
    status: 'open',
    eligibility: { eligibility_confidence: 'structured' },
    ...overrides
  };
}

test('isOfficialDomain allows .gov.in / .nic.in / statutory and blocks aggregators', () => {
  assert.equal(isOfficialDomain('https://upsc.gov.in/examinations'), true);
  assert.equal(isOfficialDomain('https://upsconline.nic.in'), true);
  assert.equal(isOfficialDomain('https://www.ibps.in'), true);
  assert.equal(isOfficialDomain('https://sarkariresult.com/test'), false);
  assert.equal(isOfficialDomain('https://freejobalert.com'), false);
});

test('validateJobRecord accepts valid records and rejects malformed ones', () => {
  assert.equal(validateJobRecord(sampleJob()).valid, true);
  const bad = sampleJob({ official_apply_url: 'not-a-valid-url', id: 'x' });
  const check = validateJobRecord(bad);
  assert.equal(check.valid, false);
  assert.ok(check.errors.length >= 2);
});

test('normaliseLifecycleStatus sets closing_soon (<=7d), expired (<0d), upcoming, open', () => {
  assert.equal(normaliseLifecycleStatus(sampleJob({ last_date: '2026-12-10' }), '2026-12-12'), 'expired');
  assert.equal(normaliseLifecycleStatus(sampleJob({ last_date: '2026-12-18' }), '2026-12-12'), 'closing_soon');
  assert.equal(normaliseLifecycleStatus(sampleJob({ application_start: '2027-01-05', last_date: '2027-02-05' }), '2026-12-12'), 'upcoming');
  assert.equal(normaliseLifecycleStatus(sampleJob({ last_date: '2027-02-20' }), '2026-12-12'), 'open');
});

test('deduplicateJobs keeps official/structured version over aggregator duplicate', () => {
  const agg = sampleJob({
    id: 'agg_ssc_cgl',
    source_type: 'aggregator',
    eligibility: { eligibility_confidence: 'needs_manual_review' }
  });
  const official = sampleJob({
    id: 'official_ssc_cgl',
    source_type: 'official',
    eligibility: { eligibility_confidence: 'structured' }
  });
  const merged = deduplicateJobs([agg, official]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].source_type, 'official');
  assert.equal(merged[0].eligibility.eligibility_confidence, 'structured');
});

test('mergeAndPartitionFeed moves expired jobs to archive and quarantines malformed jobs', () => {
  const res = mergeAndPartitionFeed({
    scrapedJobs: [
      sampleJob({ id: 'active_one', notification_number: 'N1', last_date: '2027-03-01' }),
      sampleJob({ id: 'expired_one', notification_number: 'N2', last_date: '2026-12-01' }),
      { id: 'broken_one' }
    ],
    existingJobs: [],
    existingArchive: [],
    manualJobs: [],
    todayIso: '2026-12-12'
  });
  assert.equal(res.activeJobs.length, 1);
  assert.equal(res.archivedJobs.length, 1);
  assert.equal(res.quarantined.length, 1);
});

test('parseUpscActiveExamsHtml parses UPSC exam links safely into needs_manual_review records', () => {
  const html = `
    <div class="view-content">
      <a href="/sites/default/files/Notice-CAPF-2027.pdf">Central Armed Police Forces Examination 2027 - Closing 15-03-2027</a>
      <a href="/previous-question-papers">Previous Question Papers</a>
    </div>
  `;
  const jobs = parseUpscActiveExamsHtml(html, '2026-12-12T00:00:00Z');
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].source_site, 'upsc.gov.in');
  assert.equal(jobs[0].last_date, '2027-03-15');
  assert.equal(jobs[0].eligibility.eligibility_confidence, 'needs_manual_review');
});
