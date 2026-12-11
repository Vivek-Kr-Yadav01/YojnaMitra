import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'apprenticeship_india',
  organisation: 'National Apprenticeship Promotion Scheme (NAPS)',
  department: 'Ministry of Skill Development & Entrepreneurship',
  site: 'apprenticeshipindia.gov.in',
  url: 'https://www.apprenticeshipindia.gov.in',
  applyUrl: 'https://www.apprenticeshipindia.gov.in/apprenticeship/opportunity',
  postType: 'apprenticeship',
  level: 'central',
  salaryText: '₹7,700 – ₹12,000/month DBT stipend',
  minMonthlyInr: 7700,
  defaultDocs: ['aadhaar_id_proof', 'iti_certificate', 'marksheets_10th_12th', 'bank_passbook']
});
