// Calendar for the departure and return dates of the trip form (TripEnquiry.astro), using flatpickr (MIT).
// It loads quietly once the page is idle, or at once when someone reaches for a date, so it never slows the
// first paint. Until then (or if it cannot load) the boxes are the browser's own date fields.
// - Dates are kept as YYYY-MM-DD in the original fields; people see "Fri, 15 Jan 2027".
// - Past dates and dates more than about 11 months ahead cannot be picked.
// - Round trip: after choosing the departure, the return calendar opens, and the days in between are shaded.
import type { Instance } from 'flatpickr/dist/types/instance';

interface Options {
  needsReturn: () => boolean;
  onChange: () => void;
}

export function attachCalendar(depart: HTMLInputElement, ret: HTMLInputElement, opts: Options) {
  let ready: Promise<{ d: Instance; r: Instance } | null> | null = null;

  const shade = (dayElem: HTMLElement & { dateObj?: Date }) => {
    const day = dayElem.dateObj;
    if (!day) return;
    const v = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    if (depart.value && v === depart.value) dayElem.classList.add('range-start');
    if (depart.value && ret.value && v > depart.value && v < ret.value) dayElem.classList.add('in-trip');
  };

  const load = () =>
    (ready ??= (async () => {
      try {
        const [{ default: flatpickr }] = await Promise.all([
          import('flatpickr'),
          import('flatpickr/dist/flatpickr.min.css'),
        ]);
        const common = {
          dateFormat: 'Y-m-d',
          altInput: true,
          altFormat: 'D, j M Y',
          minDate: 'today',
          maxDate: new Date(Date.now() + 330 * 864e5),
          locale: { firstDayOfWeek: 1 },
          onDayCreate: (_d: Date[], _s: string, _fp: Instance, dayElem: HTMLElement) => shade(dayElem),
        };
        const r = flatpickr(ret, { ...common, onChange: () => opts.onChange() }) as Instance;
        const d = flatpickr(depart, {
          ...common,
          onChange: (sel: Date[]) => {
            r.set('minDate', sel[0] ?? 'today');
            if (ret.value && depart.value && ret.value < depart.value) r.clear();
            opts.onChange();
            if (opts.needsReturn() && !ret.value) setTimeout(() => r.open(), 80);
          },
        }) as Instance;
        if (depart.value) r.set('minDate', depart.value);
        // the labels point at the boxes people actually see
        for (const fp of [d, r]) {
          if (!fp.altInput) continue;
          fp.altInput.id = fp.input.id;
          fp.input.removeAttribute('id');
          fp.altInput.placeholder = 'Choose a date';
        }
        return { d, r };
      } catch {
        return null;
      }
    })());

  // load when the browser is idle after the page has loaded, or straight away on first use
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
    .requestIdleCallback;
  const soon = () => (idle ? idle(load, { timeout: 3000 }) : setTimeout(load, 1500));
  if (document.readyState === 'complete') soon();
  else window.addEventListener('load', soon, { once: true });
  for (const el of [depart, ret]) {
    el.addEventListener(
      'pointerdown',
      async (e) => {
        if (ready) return;
        e.preventDefault();
        const cal = await load();
        (el === depart ? cal?.d : cal?.r)?.open();
      },
      { once: true },
    );
    el.addEventListener('focus', () => load(), { once: true });
  }

  return {
    /** the box people see for a date field (the calendar's, once it has loaded) */
    visible: (input: HTMLInputElement) =>
      ((input as HTMLInputElement & { _flatpickr?: Instance })._flatpickr?.altInput as HTMLInputElement | undefined) ?? input,
    /** after the dates were changed in code */
    refresh: async () => {
      const cal = await ready;
      if (!cal) return;
      cal.d.setDate(depart.value || [], false);
      cal.r.setDate(ret.value || [], false);
      cal.r.set('minDate', depart.value || 'today');
    },
    clearReturn: async () => {
      ret.value = '';
      (await ready)?.r.clear(false);
    },
  };
}
