import fs from 'node:fs/promises';
import path from 'node:path';
import { createOfficialHtmlAdapter } from '../core/htmlSourceAdapter.mjs';

/**
 * Loads state recruitment boards from config/states.json and executes enabled boards
 * individually so each state board's uptime & health is isolated.
 */
export async function fetchAllEnabledStateBoards(nowIso = new Date().toISOString()) {
  const cfgPath = path.resolve(process.cwd(), 'scripts', 'ingest', 'config', 'states.json');
  const raw = await fs.readFile(cfgPath, 'utf8');
  const { states } = JSON.parse(raw);

  const results = [];
  for (const board of states) {
    if (!board.enabled) continue;
    const adapter = createOfficialHtmlAdapter({
      id: board.id,
      organisation: board.organisation,
      department: board.department,
      site: board.site,
      url: board.url,
      applyUrl: board.applyUrl,
      postType: board.postType || 'government',
      level: 'state',
      states: [board.state]
    });
    results.push(await adapter.fetchJobs(nowIso));
  }
  return results;
}
