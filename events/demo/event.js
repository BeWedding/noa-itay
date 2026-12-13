/**
 * Wedding Invitation – Event File
 * ================================
 * Everything that belongs to one couple lives here: names, parents, date,
 * schedule, venue, texts, RSVP endpoint, gift links and calendar entry.
 * apply-config.js writes these values into the page; index.html holds no
 * couple-specific text.
 *
 * "demo" is a FICTIONAL couple for showing and testing the product.
 * No real people, venue, payment links or personal sheets.
 */

const WEDDING_CONFIG = {
  // Bump after re-running make-event-assets.py.txt, so phones fetch the new seal.
  assetsVersion: 2,

  /* ── Couple ─────────────────────────────────────── */
  bride: {
    firstName: 'נועה',
    lastName: 'כהן',
    fullName: 'נועה כהן',
  },
  groom: {
    firstName: 'איתי',
    lastName: 'לוי',
    fullName: 'איתי לוי',
  },
  coupleDisplayShort: 'נועה ואיתי',

  /* ── Parents (each line: a role and the names, as they should appear) ── */
  parents: [
    { role: 'הורי הכלה', names: 'דוד ורחל כהן' },
    { role: 'הורי החתן', names: 'יוסי ומיכל לוי' },
  ],

  /* ── Photos (optional, up to 3) ──────────────────
     Shown in arch frames above the invitation title. Leave empty for no photos.
     Keep files in this event's folder, portrait (4:5), about 800×1000, under 250 KB.
     position: optional focal point, e.g. 'center 30%' to keep faces in the frame. */
  photos: [
    // { src: 'events/<slug>/photos/couple.jpg', alt: 'שמות בני הזוג', position: 'center 30%' },
  ],

  /* ── Date & Time ────────────────────────────────── */
  date: {
    iso: '2027-06-17',          // YYYY-MM-DD. The page derives "17 · 06 · 2027" and "יום חמישי" from it.
    timezone: 'Asia/Jerusalem', // all times in this file are wall-clock times in this zone
    // dayOfWeek: 'יום רביעי',  // optional: overrides the derived day name
  },
  schedule: [
    { time: '19:00', label: 'קבלת פנים' },
    { time: '20:00', label: 'חופה וקידושין' },
    { time: '20:45', label: 'ארוחה וריקודים' },
  ],
  // The countdown counts down to calendar.startDateTime.
  // Optional: countdownTarget: '2027-06-17T19:00:00' to count to a different moment.

  /* ── Venue ──────────────────────────────────────── */
  venue: {
    name: 'אולם הדוגמה',          // fictional venue
    shortName: 'אולם הדוגמה',     // used on the RSVP card: "<shortName> <city>"
    city: 'תל אביב',
    address: 'רחוב הדוגמה 1, תל אביב',
    wazeLink: 'https://waze.com/ul?q=%D7%AA%D7%9C%20%D7%90%D7%91%D7%99%D7%91&navigate=yes',
    googleMapsLink: 'https://www.google.com/maps/search/%D7%AA%D7%9C%20%D7%90%D7%91%D7%99%D7%91',
    // Optional picture of the venue, kept in this event's folder. Left out, the frame is hidden.
    // Use only a picture the couple has the rights to (see docs/LICENSES.md).
    // image: 'events/demo/venue.jpg', imageAlt: '',
  },

  /* ── Gift (Bit / PayBox) ─────────────────────────
     Fill in at least one; the gift box stays hidden while all are empty. */
  gift: {
    phone: '',        // the number registered in Bit / PayBox, e.g. '050-1234567'
    bitLink: '',      // optional: a Bit payment link
    payboxLink: '',   // optional: a PayBox group link
  },

  /* ── Tab title and link preview (all optional) ───
     Left out, they are made from the names, date and venue:
       title        "<coupleDisplayShort> — הזמנה לחתונה"
       description  "הזמנה לחתונה של <bride.fullName> ו<groom.fullName> — 24.02.2027"
       share.description (WhatsApp)  "<headline> 24.02.2027 · <venue name>, <city>" */
  meta: {
    title: 'נועה ואיתי — הזמנה לדוגמה',
    description: 'דוגמה להזמנת חתונה דיגיטלית, לתצוגה בלבד. הזוג, המקום והפרטים בדויים.',
  },
  share: {
    headline: 'הזמנה לדוגמה',   // also printed on og-card.jpg
    description: 'דוגמה להזמנת חתונה דיגיטלית · לתצוגה בלבד',
  },
  // Shown pinned at the top of every screen. Only for the demo; real events leave it out.
  notice: 'הזמנה לדוגמה · לתצוגה בלבד · הפרטים בדויים',
  copyright: '© BeWedding · כל הזכויות שמורות',
  // Seal letters (make-event-assets.py.txt). Default: first letter of the bride (right) and groom (left).
  // monogram: { right: 'א', left: 'א' },

  /* ── Texts ──────────────────────────────────────── */
  texts: {
    envelopeBlessing: 'בשעה טובה',
    envelopeCta: 'געו לפתיחת ההזמנה',

    heroSouls: 'אחרי שנים של צחוק, מסעות וחלומות משותפים',
    heroStory: 'הגיע הזמן לחגוג את ההתחלה שלנו',
    heroScroll: 'גללו מטה',

    invitationTitle: 'בשעה טובה ומוצלחת, אנחנו מתחתנים!',
    invitationBody: 'נשמח שתהיו איתנו ביום המיוחד שלנו.',

    venueTitle: 'כאן חוגגים',

    rsvpTitle: 'נשמח לחגוג איתכם',
    rsvpSubtitle: 'אשרו הגעה כדי שנוכל להתכונן לקראתכם.',

    footerMessage: 'מחכים לראותכם, באהבה',
  },

  /* ── RSVP ───────────────────────────────────────── */
  rsvp: {
    backendEnabled: false, // public demo: the form works but no answers are saved
    endpoint: '',          // this event's own Apps Script /exec URL (rsvp-backend/SETUP.md)
    eventId: '',           // same value as EVENT_ID in that event's Code.gs, e.g. 'dana-yonatan-k7q2'
    // Menu choices shown as chips. "on" is an optional label shown while selected;
    // the answer sent is always "label". An empty list hides the whole block.
    dietOptions: [
      { label: 'צמחוני' },
      { label: 'טבעוני' },
      { label: 'ללא גלוטן' },
    ],
  },

  /* ── Calendar Event ─────────────────────────────── */
  calendar: {
    title: 'החתונה של נועה ואיתי 💕',
    description: 'חתונה של נועה כהן ואיתי לוי',
    location: 'אולם הדוגמה, רחוב הדוגמה 1, תל אביב',
    startDateTime: '2027-06-17T19:00:00', // local time; summer/winter offset is handled automatically
    endDateTime: '2027-06-18T00:30:00',
  },
};

// Freeze to prevent accidental mutation
Object.freeze(WEDDING_CONFIG);
