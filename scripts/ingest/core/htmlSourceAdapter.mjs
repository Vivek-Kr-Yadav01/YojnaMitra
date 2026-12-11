import { extractLinks, fetchPolite } from './httpClient.mjs';

function slugifyId(prefix, text) {
  return (
    prefix +
    '_' +
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 56)
  );
}

/**
 * Factory creating a small, fault-isolated adapter for an official recruitment portal.
 */
export function createOfficialHtmlAdapter(config) {
  const {
    id,
    organisation,
    department,
    site,
    url,
    applyUrl,
    postType = 'government',
    level = 'central',
    states = ['all_india'],
    linkKeywords = /recruit|notif|advt|vacancy|vacancies|career|exam|apply|engagement|apprentice|intern/i,
    ignoreKeywords = /archive|syllabus|old question|result archive|tender|corrigendum only|privacy policy|sitemap/i,
    salaryText = 'As per official pay matrix / notification',
    minMonthlyInr = null,
    defaultDocs = ['aadhaar_id_proof', 'photo_signature', 'marksheets_10th_12th', 'degree_certificate', 'caste_certificate']
  } = config;

  return {
    SOURCE_META: { id, name: organisation, url, site },
    async fetchJobs(nowIso = new Date().toISOString()) {
      const res = await fetchPolite(url);
      if (!res.ok) {
        return {
          sourceId: id,
          ok: false,
          blocked: res.blockedByRobots || res.status === 403 || res.status === 401,
          error: res.error || `HTTP ${res.status}`,
          jobs: []
        };
      }

      const links = extractLinks(res.body, url);
      const seen = new Set();
      const jobs = [];

      for (const link of links) {
        const text = link.text.trim();
        if (text.length < 10 || text.length > 220) continue;
        if (!linkKeywords.test(text) && !/\.pdf$/i.test(link.url)) continue;
        if (ignoreKeywords.test(text)) continue;
        if (seen.has(link.url)) continue;
        seen.add(link.url);

        jobs.push({
          id: slugifyId(id, text),
          notification_number: null,
          title: { en: text, hi: null },
          organisation,
          department,
          source_site: site,
          source_type: 'official',
          post_type: postType,
          level,
          vacancies: null,
          vacancies_text: 'See official notification',
          job_location_states: states,
          notification_date: nowIso.slice(0, 10),
          application_start: null,
          last_date: null,
          exam_date: null,
          application_mode: 'online',
          application_fee: {
            general: null,
            note_en: 'Check official notification PDF for category-wise fee.',
            note_hi: 'श्रेणी-वार शुल्क के लिए आधिकारिक अधिसूचना देखें।'
          },
          salary_or_pay_level: {
            text_en: salaryText,
            min_monthly_inr: minMonthlyInr
          },
          official_notification_url: link.url,
          official_apply_url: applyUrl || url,
          source_page_url: url,
          last_verified_at: nowIso,
          status: 'open',
          eligibility: {
            nationality_allowed: ['indian'],
            documents_required: defaultDocs,
            other_conditions: {
              en: `Extracted automatically from ${site}. Open official notification to check age, qualification, and deadline.`
            },
            eligibility_confidence: 'needs_manual_review'
          }
        });

        if (jobs.length >= 10) break;
      }

      return {
        sourceId: id,
        ok: true,
        blocked: false,
        jobs
      };
    }
  };
}
