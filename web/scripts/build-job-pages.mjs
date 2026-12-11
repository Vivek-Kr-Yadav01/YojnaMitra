import fs from 'node:fs/promises';
import path from 'node:path';

const WEB_DIR = process.cwd();
const FEED_PATH = path.join(WEB_DIR, 'public', 'data', 'jobs.json');
const DIST_DIR = path.join(WEB_DIR, 'dist');
const SITE_ORIGIN = 'https://vivek-kr-yadav01.github.io/YojnaMitra';

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generates static Open Graph HTML pages at dist/jobs/<id>/index.html and dist/sitemap-jobs.xml
 * so every job is shareable with WhatsApp/Google rich previews and redirects straight into ?job=<id>.
 */
async function buildJobPages() {
  const raw = await fs.readFile(FEED_PATH, 'utf8');
  const feed = JSON.parse(raw);
  const jobs = Array.isArray(feed.jobs) ? feed.jobs : [];

  const urls = [`${SITE_ORIGIN}/`];

  for (const job of jobs) {
    const outDir = path.join(DIST_DIR, 'jobs', job.id);
    await fs.mkdir(outDir, { recursive: true });

    const title = escapeHtml(`${job.title?.en ?? job.id} — ${job.organisation} | YojanaMitra`);
    const desc = escapeHtml(
      `${job.organisation}: ${job.vacancies ?? 'Multiple'} vacancies. Last date: ${
        job.last_date ?? 'See official notice'
      }. Check eligibility privately on YojanaMitra.`
    );
    const canonical = `${SITE_ORIGIN}/?job=${encodeURIComponent(job.id)}`;
    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${desc}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${SITE_ORIGIN}/jobs/${encodeURIComponent(job.id)}/" />
    <link rel="canonical" href="${canonical}" />
    <meta http-equiv="refresh" content="0; url=../../?job=${encodeURIComponent(job.id)}" />
  </head>
  <body>
    <main style="font-family: system-ui, sans-serif; padding: 24px; max-width: 640px; margin: 0 auto;">
      <h1>${escapeHtml(job.title?.en ?? job.id)}</h1>
      <p><strong>${escapeHtml(job.organisation)}</strong> — ${escapeHtml(job.department)}</p>
      <p>${desc}</p>
      <p><a href="../../?job=${encodeURIComponent(job.id)}">Check your eligibility on YojanaMitra →</a></p>
    </main>
  </body>
</html>
`;
    await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf8');
    urls.push(`${SITE_ORIGIN}/jobs/${encodeURIComponent(job.id)}/`);
  }

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${escapeHtml(u)}</loc></url>`),
    '</urlset>'
  ].join('\n');

  await fs.writeFile(path.join(DIST_DIR, 'sitemap-jobs.xml'), sitemap, 'utf8');
  console.log(`Generated ${jobs.length} static SEO/OG job pages and sitemap-jobs.xml in dist/.`);
}

buildJobPages().catch((err) => {
  console.error('Failed to build static job share pages:', err);
  process.exitCode = 1;
});
