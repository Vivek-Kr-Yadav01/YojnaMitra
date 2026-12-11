import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'nabard',
  organisation: 'National Bank for Agriculture and Rural Development (NABARD)',
  department: 'NABARD HR / Recruitment',
  site: 'nabard.org',
  url: 'https://www.nabard.org/careers-notices1.aspx',
  applyUrl: 'https://www.nabard.org',
  postType: 'bank',
  level: 'central'
});
