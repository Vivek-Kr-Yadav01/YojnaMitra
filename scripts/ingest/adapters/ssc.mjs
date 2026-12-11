import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'ssc',
  organisation: 'Staff Selection Commission (SSC)',
  department: 'Ministry of Personnel, Public Grievances & Pensions',
  site: 'ssc.gov.in',
  url: 'https://ssc.gov.in/home/notice-board',
  applyUrl: 'https://ssc.gov.in',
  postType: 'government',
  level: 'central',
  salaryText: 'Pay Level 4 – Pay Level 7 (₹25,500 – ₹1,42,400)',
  minMonthlyInr: 25500
});
