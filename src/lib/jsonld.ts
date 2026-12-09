import { EDUCATION, HONOURS, SITE, SUMMARY } from '../data/profile.ts';

export const PERSON_ID = `${SITE.url}/#person`;

export function personSchema() {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE.name,
    url: `${SITE.url}/`,
    image: SITE.avatar,
    jobTitle: SITE.role,
    description: SUMMARY,
    email: `mailto:${SITE.email}`,
    worksFor: { '@type': 'Organization', name: 'Tata Consultancy Services', url: 'https://www.tcs.com/' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: EDUCATION[0].org },
    award: [...HONOURS],
    knowsAbout: [
      'Backend engineering',
      'Python',
      'TypeScript',
      'Go',
      'Retrieval-augmented generation',
      'Large language models',
      'Model Context Protocol',
      'Apache Kafka',
      'PostgreSQL',
      'SAP CPQ',
      'Lead-to-Cash',
    ],
    address: { '@type': 'PostalAddress', addressCountry: 'IN' },
    sameAs: [SITE.github, SITE.linkedin, SITE.devto, SITE.oriz],
  };
}

export function profilePageSchema(path: string, name: string, dateModified: string) {
  const url = new URL(path, SITE.url).href;
  return {
    '@type': 'ProfilePage',
    '@id': `${url}#page`,
    url,
    name,
    inLanguage: 'en',
    dateModified,
    mainEntity: { '@id': PERSON_ID },
    about: { '@id': PERSON_ID },
  };
}

export function graph(nodes: object[]): string {
  // Escape "<" so the JSON can never close the script element.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}
