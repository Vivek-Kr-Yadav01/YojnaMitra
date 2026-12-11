import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'drdo',
  organisation: 'Defence Research & Development Organisation (DRDO)',
  department: 'CEPTAM / RAC, Ministry of Defence',
  site: 'drdo.gov.in',
  url: 'https://www.drdo.gov.in/drdo/careers',
  applyUrl: 'https://www.drdo.gov.in/drdo/careers',
  postType: 'government',
  level: 'central'
});
