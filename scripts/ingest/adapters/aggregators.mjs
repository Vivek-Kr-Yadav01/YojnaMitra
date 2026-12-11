import { extractLinks, fetchPolite } from '../core/httpClient.mjs';
import { isOfficialDomain } from '../core/schemaValidator.mjs';

const AGGREGATOR_FEEDS = [
  { id: 'agg_freejobalert', site: 'freejobalert.com', url: 'https://www.freejobalert.com/government-jobs/' },
  { id: 'agg_sarkariresult', site: 'sarkariresult.com', url: 'https://www.sarkariresult.com/latestjob/' },
  { id: 'agg_rojgarresult', site: 'rojgarresult.com', url: 'https://www.rojgarresult.com/' },
  { id: 'agg_jagranjosh', site: 'jagranjosh.com', url: 'https://www.jagranjosh.com/sarkari-naukri-1686303810-1' },
  { id: 'agg_adda247', site: 'adda247.com', url: 'https://www.adda247.com/jobs/' }
];

function slugifyId(text) {
  return (
    'agg_' +
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 56)
  );
}

/**
 * Discovery-only aggregator scanner:
 * Used strictly to discover new notification headlines and follow/resolve the official
 * .gov.in/.nic.in/statutory URL. Never copies aggregator body text and drops any post
 * whose official government notification URL cannot be verified.
 */
export async function fetchDiscoveryOnlyOfficialLinks(nowIso = new Date().toISOString()) {
  const reports = [];

  for (const feed of AGGREGATOR_FEEDS) {
    const res = await fetchPolite(feed.url);
    if (!res.ok) {
      reports.push({
        sourceId: feed.id,
        ok: false,
        blocked: res.blockedByRobots || res.status === 403,
        error: res.error || `HTTP ${res.status}`,
        jobs: []
      });
      continue;
    }

    const links = extractLinks(res.body, feed.url).slice(0, 20);
    const jobs = [];

    for (const candidate of links) {
      if (!/online form|recruitment|notification|vacancy|advt|exam/i.test(candidate.text)) continue;

      // Case 1: The link already points directly to an official government domain
      let resolvedOfficialUrl = isOfficialDomain(candidate.url) ? candidate.url : null;

      // Case 2: Inspect the candidate aggregator detail page strictly for an official .gov.in / .nic.in link (cap at 3 checks per feed)
      if (!resolvedOfficialUrl && jobs.length < 3) {
        const detail = await fetchPolite(candidate.url);
        if (detail.ok) {
          const innerLinks = extractLinks(detail.body, candidate.url);
          const officialHit = innerLinks.find((l) => isOfficialDomain(l.url));
          if (officialHit) {
            resolvedOfficialUrl = officialHit.url;
          }
        }
      }

      if (!resolvedOfficialUrl) continue;

      const officialOrigin = new URL(resolvedOfficialUrl).origin;
      const officialHost = new URL(resolvedOfficialUrl).hostname.replace(/^www\./, '');

      jobs.push({
        id: slugifyId(candidate.text),
        notification_number: null,
        title: { en: candidate.text.slice(0, 140), hi: null },
        organisation: officialHost.toUpperCase(),
        department: 'Discovered Notification (Official Domain Verified)',
        source_site: officialHost,
        source_type: 'aggregator',
        post_type: 'government',
        level: 'central',
        vacancies: null,
        vacancies_text: 'See official notification',
        job_location_states: ['all_india'],
        notification_date: nowIso.slice(0, 10),
        application_start: null,
        last_date: null,
        exam_date: null,
        application_mode: 'online',
        application_fee: { general: null },
        salary_or_pay_level: { text_en: 'Refer official notification PDF' },
        official_notification_url: resolvedOfficialUrl,
        official_apply_url: officialOrigin,
        source_page_url: feed.url,
        last_verified_at: nowIso,
        status: 'open',
        eligibility: {
          nationality_allowed: ['indian'],
          other_conditions: {
            en: 'Notification link discovered via index and resolved to verified official portal. Read official PDF for full criteria.'
          },
          eligibility_confidence: 'needs_manual_review'
        }
      });
    }

    reports.push({
      sourceId: feed.id,
      ok: true,
      blocked: false,
      jobs
    });
  }

  return reports;
}
