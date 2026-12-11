import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'isro',
  organisation: 'Indian Space Research Organisation (ISRO)',
  department: 'Department of Space',
  site: 'isro.gov.in',
  url: 'https://www.isro.gov.in/Careers.html',
  applyUrl: 'https://www.isro.gov.in/Careers.html',
  postType: 'government',
  level: 'central'
});
