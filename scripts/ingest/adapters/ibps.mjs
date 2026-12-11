import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'ibps',
  organisation: 'Institute of Banking Personnel Selection (IBPS)',
  department: 'Public Sector Banks / RRBs',
  site: 'ibps.in',
  url: 'https://www.ibps.in',
  applyUrl: 'https://www.ibps.in',
  postType: 'bank',
  level: 'central'
});
