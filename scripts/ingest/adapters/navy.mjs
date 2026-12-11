import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'indian_navy',
  organisation: 'Indian Navy',
  department: 'Integrated Headquarters, Ministry of Defence (Navy)',
  site: 'joinindiannavy.gov.in',
  url: 'https://www.joinindiannavy.gov.in/en/event/current-events.html',
  applyUrl: 'https://www.joinindiannavy.gov.in',
  postType: 'defence',
  level: 'central'
});
