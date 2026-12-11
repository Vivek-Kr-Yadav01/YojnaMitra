import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'pm_internship',
  organisation: 'PM Internship Scheme (Ministry of Corporate Affairs)',
  department: 'Ministry of Corporate Affairs',
  site: 'pminternship.mca.gov.in',
  url: 'https://pminternship.mca.gov.in',
  applyUrl: 'https://pminternship.mca.gov.in',
  postType: 'internship',
  level: 'central',
  salaryText: '₹5,000/month stipend + ₹6,000 joining grant',
  minMonthlyInr: 5000,
  defaultDocs: ['aadhaar_id_proof', 'marksheets_10th_12th', 'bank_passbook']
});
