// POST /api/lead: emails Fly Guide each trip enquiry from the site's trip form (TripEnquiry.astro,
// src/scripts/lead.ts), so they can contact the visitor even if the visitor never presses Send in WhatsApp.
// Email goes through Resend (free plan: 3,000 a month, 100 a day). Cloudflare settings
// (Workers & Pages > flyguide > Settings > Variables and secrets):
//   RESEND_API_KEY  the Resend API key (secret). Without it nothing is sent.
//   LEAD_TO         where enquiries go (default flyguidetours@gmail.com)
//   LEAD_FROM       the sender, on the domain verified in Resend (default "Fly Guide website <alerts@flyguide.in>")
// The same enquiry from the same visitor is only sent once in 3 hours.

interface Env {
  RESEND_API_KEY?: string;
  LEAD_TO?: string;
  LEAD_FROM?: string;
}
interface Ctx {
  request: Request;
  env: Env;
}

const reply = (sent: boolean, status = 200) =>
  new Response(JSON.stringify({ sent }), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });

const clean = (v: unknown, max = 120) =>
  String(v ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, max);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pretty = (d: string) => {
  const m = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : '';
};

export async function onRequestPost({ request, env }: Ctx) {
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (fetchSite && fetchSite !== 'same-origin') return reply(false, 403);
  if (!env.RESEND_API_KEY) return reply(false);

  let b: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > 4000) return reply(false, 413);
    b = JSON.parse(text);
  } catch {
    return reply(false, 400);
  }
  if (b.website) return reply(true); // a bot filled the hidden field

  const from = clean(b.from, 80);
  const to = clean(b.to, 80);
  const date = clean(b.date, 10);
  const ret = clean(b.ret, 10);
  const name = clean(b.name, 80);
  if (!from || !to || !pretty(date)) return reply(false, 400);

  const trip = clean(b.trip, 40) || 'Trip';
  const phone = clean(b.phone, 24);
  const digits = phone.replace(/\D/g, '');
  const notes = clean(b.notes, 300);
  const n = (v: unknown, min: number) => Math.min(9, Math.max(min, parseInt(String(v), 10) || 0));
  const adults = n(b.adults, 1);
  const children = n(b.children, 0);
  const infants = Math.min(adults, n(b.infants, 0));
  const people = [
    `${adults} adult${adults === 1 ? '' : 's'}`,
    children ? `${children} child${children === 1 ? '' : 'ren'}` : '',
    infants ? `${infants} infant${infants === 1 ? '' : 's'}` : '',
  ]
    .filter(Boolean)
    .join(', ');
  const cabin = clean(b.cabin, 20);
  const travellers = `${adults}-${children}-${infants}-${cabin}`;
  const page = clean(b.page, 120);

  // once per visitor and enquiry in 3 hours (double clicks, sending by WhatsApp and then email)
  const who = digits || request.headers.get('CF-Connecting-IP') || 'anon';
  const cache = (caches as unknown as { default: Cache }).default;
  const key = new Request(
    `https://lead-alert.cache/v1/${encodeURIComponent(who)}/${encodeURIComponent(`${from}|${to}|${date}|${ret}|${travellers}`)}`,
  );
  if (await cache.match(key)) return reply(true);

  // WhatsApp link to the visitor: a 10-digit number is taken as Indian (+91)
  const wa = digits.length === 10 ? `91${digits}` : digits;
  const lines = [
    `New trip enquiry on flyguide.in`,
    ``,
    `Name: ${name || 'not given'}`,
    `WhatsApp / phone: ${phone || 'not given'}`,
    ``,
    `Trip: ${trip}`,
    `From: ${from}`,
    `To: ${to}`,
    `Departure: ${pretty(date)}`,
    ret ? `Return: ${to} to ${from}, ${pretty(ret)}` : '',
    `Passengers: ${people}`,
    cabin ? `Class: ${cabin}` : '',
    notes ? `Notes: ${notes}` : '',
    ``,
    wa ? `WhatsApp them: https://wa.me/${wa}` : 'No number given: they were sent to WhatsApp to message you.',
    wa ? `Call them: tel:+${wa}` : '',
    page ? `Sent from: https://www.flyguide.in${page}` : '',
  ].filter(Boolean);

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.LEAD_FROM || 'Fly Guide website <alerts@flyguide.in>',
        to: [env.LEAD_TO || 'flyguidetours@gmail.com'],
        subject: `Trip enquiry: ${from} to ${to}, ${pretty(date)}${
          name || phone ? ` (${[name, phone].filter(Boolean).join(', ')})` : ''
        }`,
        text: lines.join('\n'),
      }),
    });
    if (!res.ok) return reply(false, 502);
  } catch {
    return reply(false, 502);
  }
  await cache.put(key, new Response('1', { headers: { 'Cache-Control': 'public, max-age=10800' } }));
  return reply(true);
}
