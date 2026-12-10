// llms.txt: a plain-text map of the site for AI crawlers (https://llmstxt.org/).
import type { APIRoute } from 'astro';
import { PAGE_FLAGS_META, isPageEnabled } from '../data/page-flags.ts';
import { SITE, SUMMARY } from '../data/profile.ts';

export const GET: APIRoute = () => {
  const groups = ['work', 'library', 'me', 'connect'] as const;
  const lines = [`# ${SITE.name}`, '', `> ${SUMMARY}`, '', `Contact: ${SITE.email}. Code: ${SITE.github}.`, ''];
  for (const g of groups) {
    lines.push(`## ${g[0].toUpperCase()}${g.slice(1)}`, '');
    for (const p of PAGE_FLAGS_META.filter(m => m.group === g && isPageEnabled(m.key))) {
      lines.push(`- [${p.label}](${new URL(p.path, SITE.url).href})`);
    }
    lines.push('');
  }
  lines.push(
    '## Resume',
    '',
    `- [Resume](${SITE.url}/resume/)`,
    `- [Resume PDF](${SITE.url}/resume/chirag-singhal-resume.pdf)`,
    '',
  );
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
