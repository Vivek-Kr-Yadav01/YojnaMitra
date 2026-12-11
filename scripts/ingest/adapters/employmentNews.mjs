import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'employment_news',
  organisation: 'Employment News (Publications Division)',
  department: 'Ministry of Information & Broadcasting',
  site: 'employmentnews.gov.in',
  url: 'https://www.employmentnews.gov.in/NewEmp/MoreContentNew.aspx',
  applyUrl: 'https://www.employmentnews.gov.in',
  postType: 'government',
  level: 'central'
});
