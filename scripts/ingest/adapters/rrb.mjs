import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

export const { SOURCE_META, fetchJobs } = createOfficialHtmlAdapter({
  id: 'rrb',
  organisation: 'Railway Recruitment Board (RRB)',
  department: 'Ministry of Railways',
  site: 'rrbapply.gov.in',
  url: 'https://indianrailways.gov.in/railwayboard/view_section.jsp?lang=0&id=0,7,1281',
  applyUrl: 'https://www.rrbapply.gov.in',
  postType: 'railway',
  level: 'central'
});
