import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'indian_air_force',
  organisation: 'Indian Air Force (Agnipath Vayu)',
  department: 'Central Airmen Selection Board (CASB)',
  site: 'agnipathvayu.cdac.in',
  url: 'https://agnipathvayu.cdac.in/AV/',
  applyUrl: 'https://agnipathvayu.cdac.in',
  postType: 'defence',
  level: 'central'
});
