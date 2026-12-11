import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'sbi',
  organisation: 'State Bank of India (SBI)',
  department: 'SBI Central Recruitment & Promotion Department',
  site: 'sbi.co.in',
  url: 'https://sbi.co.in/web/careers/current-openings',
  applyUrl: 'https://sbi.co.in/web/careers',
  postType: 'bank',
  level: 'central'
});
