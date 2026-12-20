import type { APIRoute } from 'astro';
import { business, fullAddress, listAnd } from '../config/site';
import { destinations, regionLabels } from '../data/destinations';
import { services } from '../data/services';
import { generalFaqs } from '../data/faqs';
import { itineraries, nightsDays, routeNames } from '../data/itineraries';

// llms.txt: a plain summary for AI assistants and answer engines (https://llmstxt.org)
export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://www.flyguide.in');
  const url = (path: string) => new URL(path, base).href;

  const lines = [
    `# ${business.name}`,
    '',
    `> ${business.name} is a travel agency in Pazhayannur, Thrissur district, Kerala, India. It books domestic and international flight tickets and plans holiday packages, group tours, Kerala trips and houseboat cruises.`,
    '',
    '## Key facts',
    '',
    `- Office: ${fullAddress}, India`,
    `- Phone: ${business.phones.map((p) => `${p.display} (${p.person})`).join(', ')}`,
    `- WhatsApp: ${business.phones[0].display}`,
    `- Email: ${business.email}`,
    `- Founders: ${business.founders.map((f) => f.fullName).join(' and ')}`,
    `- Languages: ${business.languages.join(', ')}`,
    `- Areas served: ${listAnd(business.serviceAreas)}, and all of Kerala (booking by WhatsApp or phone, no office visit needed)`,
    `- How to book: send route, dates and number of travellers on WhatsApp, call, email or visit the office.`,
    '',
    '## Services',
    '',
    ...services.map((s) => `- [${s.title}](${url(`/services/#${s.slug}`)}): ${s.summary}`),
    '',
    '## Destinations',
    '',
    ...destinations.map((d) => `- [${d.name}](${url(`/destinations/${d.slug}/`)}) (${regionLabels[d.region]}): ${d.summary}`),
    '',
    '## Itineraries',
    '',
    'Ready-made day-by-day plans. Prices depend on dates, hotels and group size, so they are quoted on WhatsApp.',
    '',
    ...itineraries.map((it) => `- [${it.title}](${url(`/itineraries/${it.slug}/`)}) (${nightsDays(it)}): ${routeNames(it).join(', ')}. ${it.summary}`),
    '',
    '## Pages',
    '',
    `- [Home](${url('/')})`,
    `- [Services](${url('/services/')})`,
    `- [Destinations](${url('/destinations/')})`,
    `- [Itineraries](${url('/itineraries/')})`,
    `- [Gallery](${url('/gallery/')})`,
    `- [About](${url('/about/')})`,
    `- [Contact](${url('/contact/')})`,
    '',
    '## Frequently asked questions',
    '',
    ...generalFaqs.flatMap((f) => [`### ${f.q}`, '', f.a, '']),
  ];

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
