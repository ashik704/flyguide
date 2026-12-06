// GET /api/flights?from=COK&to=DXB&date=2027-01-15[&return=2027-01-22]&adults=2
// Cloudflare Pages Function behind the flight search (src/pages/flights.astro). It asks Google Flights
// through SerpApi and returns a short list of flights, cheapest first.
// - The SerpApi key lives only in Cloudflare (Pages > Settings > Variables and secrets: SERPAPI_KEY).
// - Every new search uses one SerpApi search (free plan: 250 a month). The same search (route, dates,
//   travellers) is answered from Cloudflare's cache for 6 hours, at no cost.
// - When searches run out or anything fails, it answers { status: 'limit' | 'error' | 'unavailable' }
//   and the page asks the visitor to contact Fly Guide instead.

interface Env {
  SERPAPI_KEY?: string;
}
interface Ctx {
  request: Request;
  env: Env;
  waitUntil(p: Promise<unknown>): void;
}

const CACHE_SECONDS = 6 * 60 * 60;
const MAX_DAYS_AHEAD = 330;

const json = (body: unknown, status = 200, cacheSeconds = 0) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheSeconds ? `public, max-age=${cacheSeconds}` : 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));

interface Leg {
  airline?: string;
  airline_logo?: string;
  flight_number?: string;
  duration?: number;
  departure_airport?: { id?: string; name?: string; time?: string };
  arrival_airport?: { id?: string; name?: string; time?: string };
}
interface Option {
  price?: number;
  total_duration?: number;
  flights?: Leg[];
  layovers?: { id?: string; name?: string; duration?: number; overnight?: boolean }[];
}

export async function onRequestGet({ request, env, waitUntil }: Ctx) {
  const url = new URL(request.url);

  // only our own pages may use it (stops other sites from spending the searches)
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (fetchSite && fetchSite !== 'same-origin') return json({ status: 'forbidden' }, 403);

  const from = (url.searchParams.get('from') || '').toUpperCase();
  const to = (url.searchParams.get('to') || '').toUpperCase();
  const date = url.searchParams.get('date') || '';
  const ret = url.searchParams.get('return') || '';
  const adults = Math.min(9, Math.max(1, parseInt(url.searchParams.get('adults') || '1', 10) || 1));

  const today = new Date().toISOString().slice(0, 10);
  const last = new Date(Date.now() + MAX_DAYS_AHEAD * 864e5).toISOString().slice(0, 10);
  if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to) || from === to) return json({ status: 'invalid' }, 400);
  if (!isDate(date) || date < today || date > last) return json({ status: 'invalid' }, 400);
  if (ret && (!isDate(ret) || ret < date || ret > last)) return json({ status: 'invalid' }, 400);

  if (!env.SERPAPI_KEY) return json({ status: 'unavailable' }, 503);

  // answer repeat searches from the cache (same route, dates and travellers)
  const cache = (caches as unknown as { default: Cache }).default;
  const cacheKey = new Request(
    `https://flight-search.cache/v1?from=${from}&to=${to}&date=${date}&return=${ret}&adults=${adults}`,
  );
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  const api = new URL('https://serpapi.com/search.json');
  const params: Record<string, string> = {
    engine: 'google_flights',
    departure_id: from,
    arrival_id: to,
    outbound_date: date,
    type: ret ? '1' : '2', // 1 return, 2 one-way
    adults: String(adults),
    currency: 'INR',
    hl: 'en',
    gl: 'in',
    api_key: env.SERPAPI_KEY,
  };
  if (ret) params.return_date = ret;
  for (const [k, v] of Object.entries(params)) api.searchParams.set(k, v);

  let data: { error?: string; best_flights?: Option[]; other_flights?: Option[]; price_insights?: { lowest_price?: number; typical_price_range?: number[] } };
  try {
    const res = await fetch(api.toString(), { signal: AbortSignal.timeout(25_000) });
    data = await res.json();
    if (!res.ok && !data?.error) throw new Error(`HTTP ${res.status}`);
  } catch {
    return json({ status: 'error' }, 502);
  }
  if (data.error) {
    // e.g. "Your account has run out of searches."
    const limit = /run out|limit|exceed|quota/i.test(data.error);
    const none = /no results|hasn't returned any results/i.test(data.error);
    if (none) return json({ status: 'ok', flights: [], adults, ret: Boolean(ret), checked: new Date().toISOString() }, 200);
    return json({ status: limit ? 'limit' : 'error' }, limit ? 429 : 502);
  }

  const flights = [...(data.best_flights ?? []), ...(data.other_flights ?? [])]
    .filter((o) => typeof o.price === 'number' && o.flights?.length)
    .sort((a, b) => (a.price ?? 0) - (b.price ?? 0))
    .slice(0, 30)
    .map((o) => {
      const legs = o.flights!;
      const first = legs[0];
      const lastLeg = legs[legs.length - 1];
      return {
        price: o.price,
        airlines: [...new Set(legs.map((l) => l.airline).filter(Boolean))],
        logo: first.airline_logo ?? null,
        numbers: legs.map((l) => l.flight_number).filter(Boolean),
        depart: { code: first.departure_airport?.id, time: first.departure_airport?.time },
        arrive: { code: lastLeg.arrival_airport?.id, time: lastLeg.arrival_airport?.time },
        stops: legs.length - 1,
        via: (o.layovers ?? []).map((l) => ({ code: l.id, duration: l.duration, overnight: Boolean(l.overnight) })),
        duration: o.total_duration ?? null,
      };
    });

  const typical = data.price_insights?.typical_price_range;
  const body = {
    status: 'ok',
    adults,
    ret: Boolean(ret),
    checked: new Date().toISOString(),
    typical: Array.isArray(typical) && typical.length === 2 ? typical : null,
    flights,
  };
  const response = json(body, 200, CACHE_SECONDS);
  waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
