import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'rozgar_mela',
  organisation: 'Rozgar Mela / DoPT Recruitment Drive',
  department: 'Department of Personnel & Training',
  site: 'rozgarmela.gov.in',
  url: 'https://rozgarmela.gov.in',
  applyUrl: 'https://rozgarmela.gov.in',
  postType: 'government',
  level: 'central'
});
