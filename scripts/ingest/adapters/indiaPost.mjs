import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'india_post',
  organisation: 'India Post (Department of Posts)',
  department: 'Ministry of Communications',
  site: 'indiapost.gov.in',
  url: 'https://www.indiapost.gov.in/VAS/Pages/Content/Recruitments.aspx',
  applyUrl: 'https://indiapostgdsonline.gov.in',
  postType: 'government',
  level: 'central'
});
