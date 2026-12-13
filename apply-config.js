/**
 * Wedding Invitation – Apply Event Data
 * ======================================
 * Writes the event file (WEDDING_CONFIG) into the page. It runs before app.js
 * and the animation bundle, because those read the finished text.
 *
 *   data-text="key"      → textContent from texts.key, or from a dotted path
 *                          such as "bride.fullName"
 *   data-fill="name"     → built here from structured data (see FILL below)
 *
 * It also defines WeddingDates, the one place that turns the event's dates
 * into display text and into real moments in time (used by app.js too).
 */

/* ── Dates ──────────────────────────────────────────
   Event times are written as local wall-clock time ("2027-08-18T19:30:00")
   in the event's timezone. Israel switches between UTC+2 and UTC+3, so the
   offset is looked up for that exact moment instead of being fixed. */
const WeddingDates = (function () {
  const pad = n => String(n).padStart(2, '0');

  function parseIso(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    return m ? { y: +m[1], mo: +m[2], d: +m[3] } : null;
  }

  // "2027-02-24" → "24 · 02 · 2027"
  function dotted(iso) {
    const p = parseIso(iso);
    return p ? `${pad(p.d)} · ${pad(p.mo)} · ${p.y}` : '';
  }

  // "2027-02-24" → "24.02.2027"
  function plain(iso) {
    const p = parseIso(iso);
    return p ? `${pad(p.d)}.${pad(p.mo)}.${p.y}` : '';
  }

  // "2027-02-24" → "יום רביעי" (the calendar day itself, whatever the visitor's timezone)
  function weekday(iso) {
    const p = parseIso(iso);
    if (!p) return '';
    return new Intl.DateTimeFormat('he-IL', { weekday: 'long', timeZone: 'UTC' })
      .format(new Date(Date.UTC(p.y, p.mo - 1, p.d)));
  }

  // How far the timezone's wall clock is ahead of UTC at instant t (ms).
  function offsetAt(t, tz) {
    const parts = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(new Date(t)).forEach(x => { parts[x.type] = x.value; });
    const wall = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
    return wall - Math.floor(t / 1000) * 1000;
  }

  // "2027-08-18T19:30:00" in tz → UTC milliseconds (NaN if the text is malformed)
  function toUtcMs(local, tz) {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(local || ''));
    if (!m) return NaN;
    const asUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0));
    let t = asUtc - offsetAt(asUtc, tz);
    t = asUtc - offsetAt(t, tz); // second pass settles moments next to a clock change
    return t;
  }

  // UTC ms → "20270224T173000Z" (iCalendar UTC form)
  function icsStamp(ms) {
    return new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
  }

  return { parseIso, dotted, plain, weekday, offsetAt, toUtcMs, icsStamp };
})();

(function applyConfig() {
  const C = typeof WEDDING_CONFIG !== 'undefined' ? WEDDING_CONFIG : null;
  if (!C) { console.error('WEDDING_CONFIG missing'); return; }

  const get = (path) => {
    if (C.texts && typeof C.texts[path] === 'string') return C.texts[path];
    const v = path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), C);
    return typeof v === 'string' ? v : undefined;
  };
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  const iso = C.date && C.date.iso;
  if (!WeddingDates.parseIso(iso)) console.error('date.iso must look like 2027-02-24');
  const start = C.calendar && C.calendar.startDateTime;
  if (start && iso && start.slice(0, 10) !== iso) console.warn('calendar.startDateTime is not on date.iso');
  const venue = C.venue || {};

  const FILL = {
    'date-dotted': () => WeddingDates.dotted(iso),
    'day-of-week': () => (C.date && C.date.dayOfWeek) || WeddingDates.weekday(iso),
    'couple-short': () => C.coupleDisplayShort || '',
    'bride-first': () => (C.bride && C.bride.firstName) || '',
    'groom-first': () => (C.groom && C.groom.firstName) || '',
    'venue-line': () => [venue.name, venue.city].filter(Boolean).join(', '),
    'venue-short': () => [venue.shortName || venue.name, venue.city].filter(Boolean).join(' '),

    parents(host) {
      const list = C.parents || [];
      host.replaceChildren(...list.map(p => {
        const row = el('p');
        row.append(el('span', 'parents-role', p.role), el('span', 'parents-names', p.names));
        return row;
      }));
      host.hidden = !list.length;
    },

    schedule(host) {
      const list = C.schedule || [];
      host.replaceChildren(...list.map(s => {
        const li = el('li');
        li.append(el('span', 'evening-time', s.time), el('span', 'evening-what', s.label));
        return li;
      }));
      host.hidden = !list.length;
    },

    // The venue picture: only when the event has one (venue.image). The geese video
    // belongs to one particular picture, so it plays only when venue.geeseVideo is set.
    'venue-image'(host) {
      const img = host.querySelector('.garden-image');
      const video = host.querySelector('#geese-video');
      const canvas = host.querySelector('#geese-canvas');
      if (!venue.image || !img) { host.hidden = true; video?.remove(); canvas?.remove(); return; }
      img.src = venue.image;
      img.alt = venue.imageAlt || '';
      if (venue.geeseVideo && video) {
        const src = el('source'); src.src = venue.geeseVideo; src.type = 'video/mp4';
        video.append(src);
      } else { video?.remove(); canvas?.remove(); }
      host.hidden = false;
    },

    // Up to three photos in arch frames; the block stays hidden with none.
    photos(host) {
      const list = (C.photos || []).filter(p => p && p.src);
      if (list.length > 3) console.warn('photos: only the first 3 are shown');
      const shown = list.slice(0, 3);
      host.replaceChildren(...shown.map(p => {
        const fig = el('figure', 'couple-photo');
        const img = el('img');
        img.src = p.src;
        img.alt = p.alt || '';
        img.decoding = 'async';
        img.loading = 'lazy';
        img.draggable = false;
        if (p.position) img.style.objectPosition = p.position; // e.g. 'center 30%' to keep faces in frame
        fig.append(img);
        return fig;
      }));
      host.dataset.count = String(shown.length);
      host.hidden = !shown.length;
    },

    diet(host) {
      const list = (C.rsvp && C.rsvp.dietOptions) || [];
      host.replaceChildren(...list.map(o => {
        const b = el('button', 'chip', o.label);
        b.type = 'button';
        b.dataset.diet = o.label;
        if (o.on) b.dataset.on = o.on;
        b.setAttribute('aria-pressed', 'false');
        return b;
      }));
      const block = host.closest('.rsvp-block');
      if (block) block.hidden = !list.length;
    },
  };

  document.querySelectorAll('[data-text]').forEach(node => {
    const v = get(node.dataset.text);
    if (v !== undefined) node.textContent = v;
  });

  document.querySelectorAll('[data-fill]').forEach(node => {
    const f = FILL[node.dataset.fill];
    if (!f) return;
    const v = f(node);
    if (typeof v === 'string') node.textContent = v;
  });

  /* Head: tab title and description. The same defaults are written into the static
     HTML by tools/build-event.py.txt (keep the two in step). */
  const meta = C.meta || {};
  document.title = meta.title || `${C.coupleDisplayShort} — הזמנה לחתונה`;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.content = meta.description
    || `הזמנה לחתונה של ${C.bride.fullName} ו${C.groom.fullName} — ${WeddingDates.plain(iso)}`;

  /* Per-couple images live next to the event file (made by make-event-assets.py.txt):
     the seal on the envelope and RSVP card, the tab icon, and the 3D seal maps. */
  const evScript = [...document.scripts].map(s => s.getAttribute('src') || '')
    .map(src => /^(events\/[a-z0-9-]+\/)event\.js(\?|$)/.exec(src)).find(Boolean);
  const dir = evScript ? evScript[1] : 'assets/';
  window.WEDDING_ASSET_DIR = dir;                    // read by envelope3d.js
  const v = '?v=' + encodeURIComponent(C.assetsVersion || 1);
  document.querySelectorAll('img.seal-img, img.rsvp-seal').forEach(img => { img.src = dir + 'wax-seal.png' + v; });
  document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach(l => { l.href = dir + 'wax-seal.png' + v; });

  const env = document.querySelector('.envelope');
  if (env && C.texts && C.texts.envelopeCta) env.setAttribute('aria-label', C.texts.envelopeCta);

  /* Optional notice pinned to the top of every screen, e.g. for a sales demo:
     notice: 'הזמנה לדוגמה · לתצוגה בלבד'. Real events leave it out.
     copyright: optional second, smaller line, e.g. '© BeWedding · כל הזכויות שמורות'. */
  if (C.notice || C.copyright) {
    const n = document.createElement('div');
    n.className = 'page-notice';
    n.setAttribute('role', 'note');
    if (C.notice) {
      const t = document.createElement('span');
      t.className = 'page-notice__text';
      t.textContent = C.notice;
      n.appendChild(t);
    }
    if (C.copyright) {
      const c = document.createElement('span');
      c.className = 'page-notice__copy';
      c.textContent = C.copyright;
      n.appendChild(c);
    }
    document.body.appendChild(n);
  }
})();
