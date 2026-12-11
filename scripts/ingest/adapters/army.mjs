import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'indian_army',
  organisation: 'Indian Army',
  department: 'Directorate General of Recruiting, Ministry of Defence',
  site: 'joinindianarmy.nic.in',
  url: 'https://joinindianarmy.nic.in',
  applyUrl: 'https://joinindianarmy.nic.in',
  postType: 'defence',
  level: 'central'
});
