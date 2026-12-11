import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'rbi',
  organisation: 'Reserve Bank of India (RBI)',
  department: 'RBI Services Board',
  site: 'rbi.org.in',
  url: 'https://opportunities.rbi.org.in/Scripts/vacancies.aspx',
  applyUrl: 'https://opportunities.rbi.org.in',
  postType: 'bank',
  level: 'central'
});
