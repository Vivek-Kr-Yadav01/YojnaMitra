import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'ncs',
  organisation: 'National Career Service (NCS), MoLE',
  department: 'Ministry of Labour & Employment',
  site: 'ncs.gov.in',
  url: 'https://www.ncs.gov.in',
  applyUrl: 'https://www.ncs.gov.in/Pages/ViewJobListings.aspx',
  postType: 'government',
  level: 'central'
});
