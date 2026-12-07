// Airport suggestions for the From / To boxes of the trip form (TripEnquiry.astro).
// The list is public/data/airports.json: every airport with passenger flights, from OurAirports
// (public domain), loaded only when someone first uses a From / To box.
// Each row: [code, city, airport name, country, size: 0 large, 1 medium, 2 small]

export type Airport = [string, string, string, string, number];

let loading: Promise<Airport[]> | null = null;
export function loadAirports() {
  loading ??= fetch('/data/airports.json')
    .then((r) => r.json() as Promise<Airport[]>)
    .then((list) => {
      list.forEach((a) => {
        // "Paris (Roissy-en-France, Val-d'Oise)" → "Paris", "Muscat/Seeb" → "Muscat"
        a[1] = CITY[a[0]] ?? a[1].replace(/\s*\(.*\)\s*$/, '').replace(/\/.*$/, '').trim();
      });
      return list;
    })
    .catch(() => {
      loading = null;
      return [];
    });
  return loading;
}

/** Names people here use for a city, when the data uses another */
const CITY: Record<string, string> = {
  CCJ: 'Kozhikode', IXE: 'Mangaluru', DEL: 'Delhi', GOI: 'Goa (Dabolim)', GOX: 'Goa (Mopa)', KUL: 'Kuala Lumpur',
  DPS: 'Bali (Denpasar)', MLE: 'Malé', DMM: 'Dammam', BAH: 'Bahrain', KWI: 'Kuwait', MCT: 'Muscat', NRT: 'Tokyo',
  SYD: 'Sydney', WSI: 'Western Sydney', DWC: 'Dubai (Al Maktoum)', SAW: 'Istanbul (Sabiha Gökçen)',
  MRU: 'Mauritius', SEZ: 'Seychelles (Mahé)',
};
/** Typing a region lists its main airports, in this order */
const REGIONS: Record<string, string[]> = {
  africa: 'JNB CAI NBO ADD LOS CPT CMN DAR ZNZ JRO EBB KGL ACC MRU SEZ DSS ALG TUN'.split(' '),
};
const ALIASES: Record<string, string> = {
  kozhikode: 'CCJ', calicut: 'CCJ', cochin: 'COK', ernakulam: 'COK', kochi: 'COK', trivandrum: 'TRV',
  kannur: 'CNN', bombay: 'BOM', madras: 'MAA', bangalore: 'BLR', bengaluru: 'BLR', calcutta: 'CCU',
  kolkata: 'CCU', delhi: 'DEL', mangalore: 'IXE', mangaluru: 'IXE', coimbatore: 'CJB', madurai: 'IXM',
  goa: 'GOI', mopa: 'GOX', mecca: 'JED', makkah: 'JED', medina: 'MED', madinah: 'MED', bali: 'DPS',
  denpasar: 'DPS', maldives: 'MLE', male: 'MLE', 'kuala lumpur': 'KUL', kl: 'KUL', 'sri lanka': 'CMB',
  nepal: 'KTM', manama: 'BAH',
};

/** "Malé" matches "male", "São Paulo" matches "sao paulo" */
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Where Fly Guide's travellers fly most, and each country's main airports: these come first when
 * names match equally well ("dub" → Dubai, "kenya" → Nairobi)
 */
const POPULAR = new Set([
  ...'COK TRV CCJ CNN CJB IXE BLR MAA BOM DEL HYD GOI GOX CCU AMD PNQ JAI VNS SXR IXZ AGX DXB AUH SHJ DWC DOH MCT KWI BAH RUH JED DMM MED SLL SIN KUL BKK HKT DPS MLE CMB KTM DAD SGN HAN IST CAI LHR CDG FRA ZRH SYD MEL JFK YYZ NRT HND'.split(
    ' ',
  ),
  ...REGIONS.africa,
]);

export const label = (a: Airport) => `${a[1]} (${a[0]})`;

/** The airport code in "Kochi (COK)", a typed code, or a known city name */
export function codeOf(value: string, list: Airport[]): string | null {
  const v = value.trim();
  const m = v.match(/\(([A-Za-z]{3})\)\s*$/);
  const has = (c: string) => list.some((a) => a[0] === c);
  if (m && has(m[1].toUpperCase())) return m[1].toUpperCase();
  if (/^[A-Za-z]{3}$/.test(v) && has(v.toUpperCase())) return v.toUpperCase();
  const alias = ALIASES[v.toLowerCase()];
  if (alias && has(alias)) return alias;
  const city = list.filter((a) => a[1].toLowerCase() === v.toLowerCase());
  return city.length ? city.sort((x, y) => x[4] - y[4])[0][0] : null;
}

export function find(list: Airport[], code: string) {
  return list.find((a) => a[0] === code) ?? null;
}

function rank(list: Airport[], q: string): Airport[] {
  const s = plain(q.trim());
  if (!s) return [];
  const alias = Object.entries(ALIASES)
    .filter(([k]) => k.startsWith(s))
    .map(([, c]) => c);
  const region = s.length >= 3 ? Object.entries(REGIONS).find(([k]) => k.startsWith(s))?.[1] ?? [] : [];
  // a country word anywhere: "africa" → South Africa, "emirates" → United Arab Emirates
  const countryWord = new RegExp(`(^|[\\s-])${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
  const scored: [number, Airport][] = [];
  for (const a of list) {
    const code = a[0].toLowerCase();
    const city = plain(a[1]);
    const name = plain(a[2]);
    const country = plain(a[3]);
    let score = -1;
    let order = POPULAR.has(a[0]) ? 0 : 1 + a[4];
    // an exact code ("dub") ranks with city names, so Dubai can still come before Dublin
    if (alias.includes(a[0])) score = 1;
    else if (code === s || city.startsWith(s)) score = 2;
    else if (name.startsWith(s)) score = 3;
    else if (region.includes(a[0])) {
      score = 4;
      order = region.indexOf(a[0]);
    } else if (s.length >= 3 && (city.includes(s) || name.includes(s))) score = 5;
    else if (s.length >= 3 && countryWord.test(country)) score = 6;
    if (score >= 0) scored.push([score * 100 + order, a]);
  }
  return scored.sort((x, y) => x[0] - y[0]).slice(0, 8).map(([, a]) => a);
}

let uid = 0;

/** Turns a text box into an airport search with a suggestion list (keyboard and screen reader friendly) */
export function attachPicker(input: HTMLInputElement, opts: { enabled: () => boolean; onPick: () => void }) {
  const id = `ac-${++uid}`;
  const listbox = document.createElement('ul');
  listbox.id = id;
  listbox.className = 'ac-list';
  listbox.setAttribute('role', 'listbox');
  listbox.hidden = true;
  input.parentElement!.append(listbox);
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', id);
  input.setAttribute('aria-expanded', 'false');

  let items: Airport[] = [];
  let active = -1;

  const close = () => {
    listbox.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  };
  const highlight = (i: number) => {
    active = i;
    listbox.querySelectorAll('li').forEach((li, n) => li.setAttribute('aria-selected', String(n === i)));
    if (i >= 0) {
      input.setAttribute('aria-activedescendant', `${id}-${i}`);
      listbox.children[i]?.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  };
  const choose = (i: number) => {
    const a = items[i];
    if (!a) return;
    input.value = label(a);
    close();
    opts.onPick();
  };
  const show = async () => {
    if (!opts.enabled()) return close();
    const list = await loadAirports();
    items = rank(list, input.value.replace(/\s*\([A-Za-z]{3}\)\s*$/, ''));
    listbox.replaceChildren(
      ...items.map((a, i) => {
        const li = document.createElement('li');
        li.id = `${id}-${i}`;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');
        const main = document.createElement('span');
        main.className = 'ac-main';
        main.textContent = label(a);
        const sub = document.createElement('span');
        sub.className = 'ac-sub';
        sub.textContent = `${a[2]}, ${a[3]}`;
        li.append(main, sub);
        li.addEventListener('mousedown', (e) => e.preventDefault());
        li.addEventListener('click', () => choose(i));
        return li;
      }),
    );
    const open = items.length > 0 && document.activeElement === input;
    listbox.hidden = !open;
    input.setAttribute('aria-expanded', String(open));
    active = -1;
  };

  input.setAttribute('role', 'combobox');
  input.addEventListener('focus', () => {
    if (opts.enabled()) loadAirports();
  });
  input.addEventListener('input', show);
  input.addEventListener('blur', () => setTimeout(close, 120));
  input.addEventListener('keydown', (e) => {
    if (listbox.hidden) {
      if (e.key === 'ArrowDown') show();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      highlight(Math.min(items.length - 1, active + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      highlight(Math.max(0, active - 1));
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      choose(active);
    } else if (e.key === 'Escape') close();
  });
  return { close };
}
