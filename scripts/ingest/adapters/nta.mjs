import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'nta',
  organisation: 'National Testing Agency (NTA)',
  department: 'Ministry of Education',
  site: 'nta.ac.in',
  url: 'https://www.nta.ac.in/NoticeBoardArchive',
  applyUrl: 'https://exams.nta.ac.in',
  postType: 'teaching',
  level: 'central'
});
