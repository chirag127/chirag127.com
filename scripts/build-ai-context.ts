// Builds public/ai/context.json for the digital twin from public site data only.
import { mkdirSync, writeFileSync } from 'node:fs';
import {
  CERTIFICATIONS,
  CPQ_COMPETENCIES,
  EDUCATION,
  FEATURED,
  HONOURS,
  ROLES,
  SITE,
  SKILL_GROUPS,
  SUMMARY,
} from '../src/data/profile.ts';
import { FAQ, GEAR, PRINCIPLES, VALUES } from '../src/data/personal.ts';
import type { ContextRecord } from '../src/features/ai/context.ts';

const records: ContextRecord[] = [
  {
    id: 'profile',
    title: `${SITE.name}, ${SITE.role}`,
    url: '/me/',
    text: `${SUMMARY} Email ${SITE.email}. GitHub ${SITE.github}.`,
  },
  ...ROLES.map((r, i) => ({
    id: `role-${i}`,
    title: `${r.title}, ${r.org}`,
    url: '/work/career/',
    text: `${r.start} to ${r.end}, ${r.mode}. ${r.points.join(' ')} Stack: ${r.stack.join(', ')}.`,
  })),
  {
    id: 'cpq',
    title: 'SAP CPQ competencies',
    url: '/work/career/',
    text: CPQ_COMPETENCIES.map(c => `${c.area}: ${c.text}`).join(' '),
  },
  ...FEATURED.map(p => ({
    id: `project-${p.name}`,
    title: `Project: ${p.name}`,
    url: '/work/projects/',
    text: `${p.text} Tech: ${p.tech.join(', ')}. ${p.url}`,
  })),
  {
    id: 'skills',
    title: 'Skills',
    url: '/work/skills/',
    text: SKILL_GROUPS.map(g => `${g.title}: ${g.items.join(', ')}.`).join(' '),
  },
  {
    id: 'education',
    title: 'Education and honours',
    url: '/work/education/',
    text: [
      ...EDUCATION.map(e => `${e.title}, ${e.org}, ${e.years}. ${e.note}`),
      ...HONOURS,
      ...CERTIFICATIONS.map(c => `${c.title} (${c.issuer}, ${c.year}).`),
    ].join(' '),
  },
  {
    id: 'values',
    title: 'Values and principles',
    url: '/me/values/',
    text: [...VALUES, ...PRINCIPLES].map(v => `${v.title}: ${v.body}`).join(' '),
  },
  {
    id: 'gear',
    title: 'Gear',
    url: '/me/gear/',
    text: GEAR.map(g => `${g.category}: ${g.items.join(', ')}.`).join(' '),
  },
  { id: 'faq', title: 'FAQ', url: '/me/faq/', text: FAQ.map(f => `${f.q} ${f.a}`).join(' ') },
];

mkdirSync('public/ai', { recursive: true });
writeFileSync('public/ai/context.json', `${JSON.stringify(records, null, 2)}\n`);
console.log(`ai context written: public/ai/context.json (${records.length} records)`);
