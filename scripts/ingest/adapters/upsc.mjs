import { cleanHtmlText, extractLinks, fetchPolite } from '../core/httpClient.mjs';

export const SOURCE_META = {
  id: 'upsc',
  name: 'Union Public Service Commission (UPSC)',
  url: 'https://upsc.gov.in/examinations/active-exams',
  site: 'upsc.gov.in'
};

function slugifyId(text) {
  return (
    'upsc_' +
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60)
  );
}

function extractIsoFromText(text) {
  // Match DD-MM-YYYY or DD/MM/YYYY common in Indian govt tables
  const m = text.match(/(\d{2})[-/](\d{2})[-/](\d{4})/);
  if (!m) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

export function parseUpscActiveExamsHtml(html, nowIso) {
  const links = extractLinks(html, SOURCE_META.url);
  const candidates = [];
  const seenUrls = new Set();

  for (const link of links) {
    const low = link.text.toLowerCase();
    const looksLikeExam =
      /examination|recruitment|academy|services|cms|cds|nda|engineering|geologist|capf|epfo|forest/i.test(low) &&
      !/previous|archive|syllabus|question paper|cut off|calendar|results/i.test(low);
    if (!looksLikeExam) continue;
    if (seenUrls.has(link.url)) continue;
    seenUrls.add(link.url);

    // Search local window around link for dates if present
    const idx = html.indexOf(link.text.slice(0, 24));
    const windowText = idx !== -1 ? cleanHtmlText(html.slice(Math.max(0, idx - 200), idx + 500)) : link.text;
    const maybeDate = extractIsoFromText(windowText);

    candidates.push({
      id: slugifyId(link.text),
      notification_number: null,
      title: { en: link.text, hi: null },
      organisation: SOURCE_META.name,
      department: 'Central Civil / Defence / Technical Services',
      source_site: SOURCE_META.site,
      source_type: 'official',
      post_type: 'government',
      level: 'central',
      vacancies: null,
      vacancies_text: 'See official UPSC notice',
      job_location_states: ['all_india'],
      notification_date: nowIso.slice(0, 10),
      application_start: null,
      last_date: maybeDate,
      exam_date: null,
      application_mode: 'online',
      application_fee: {
        general: 100,
        ews: 100,
        obc: 100,
        sc: 0,
        st: 0,
        pwd: 0,
        female: 0,
        note_en: 'Typically ₹100 for Gen/OBC male; exempt for Female/SC/ST/PwBD — verify in notification PDF.',
        note_hi: 'सामान्यतः सामान्य/OBC पुरुष के लिए ₹100; महिला/SC/ST/दिव्यांग हेतु निःशुल्क।'
      },
      salary_or_pay_level: {
        text_en: '7th CPC Central Pay Matrix (see notification)',
        min_monthly_inr: 56100
      },
      official_notification_url: link.url,
      official_apply_url: 'https://upsconline.nic.in',
      source_page_url: SOURCE_META.url,
      last_verified_at: nowIso,
      status: 'open',
      eligibility: {
        nationality_allowed: ['indian'],
        documents_required: ['aadhaar_id_proof', 'photo_signature', 'degree_certificate', 'caste_certificate'],
        other_conditions: {
          en: 'Parsed automatically from UPSC Active Examinations index. Read linked PDF/page for exact age cut-off and degree criteria.'
        },
        eligibility_confidence: 'needs_manual_review'
      }
    });
  }
  return candidates.slice(0, 12);
}

/**
 * Fetches live UPSC Active Examinations and returns normalised JobPosting items.
 */
export async function fetchJobs(nowIso = new Date().toISOString()) {
  const res = await fetchPolite(SOURCE_META.url);
  if (!res.ok) {
    return {
      sourceId: SOURCE_META.id,
      ok: false,
      blocked: res.blockedByRobots || res.status === 403 || res.status === 401,
      error: res.error || `HTTP ${res.status}`,
      jobs: []
    };
  }
  const jobs = parseUpscActiveExamsHtml(res.body, nowIso);
  return {
    sourceId: SOURCE_META.id,
    ok: true,
    blocked: false,
    jobs
  };
}
