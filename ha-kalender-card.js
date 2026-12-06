/*
 * HA-Kalender – Übersichtskalender-Karte für Home Assistant
 * 7-Tage-Übersicht, Wochen- und Monatsansicht, Termine anlegen und löschen.
 * Termine werden im Browser zwischengespeichert und sofort angezeigt;
 * die Aktualisierung vom Kalenderserver läuft im Hintergrund.
 */
const HK_VERSION = "1.2.0";
const LS_CACHE = "ha-kalender-cache-v1";
const LS_SETTINGS = "ha-kalender-settings-v1";
const UD_KEY = "ha-kalender-settings";
const DAY = 86400000;

const PALETTE = ["#4a9eed", "#43a047", "#f57c00", "#e53935", "#7e57c2", "#00897b", "#d81b60", "#fbc02d", "#6d4c41", "#546e7a", "#1a3a6b", "#26c6da"];
const ICON_GROUPS = [
  ["Allgemein", ["mdi:calendar", "mdi:calendar-star", "mdi:calendar-heart", "mdi:calendar-check", "mdi:star", "mdi:heart", "mdi:flag", "mdi:bell", "mdi:pin", "mdi:lightning-bolt"]],
  ["Personen", ["hkal:mann", "hkal:frau", "hkal:paar", "mdi:account", "mdi:account-group", "mdi:human-male-female-child", "mdi:home-heart", "mdi:baby-face-outline", "mdi:account-tie", "mdi:face-woman", "mdi:face-man"]],
  ["Arbeit & Schule", ["mdi:briefcase", "mdi:laptop", "mdi:forum", "mdi:school", "mdi:book-open-variant", "mdi:pencil", "mdi:bank", "mdi:chart-line"]],
  ["Haushalt", ["mdi:trash-can", "mdi:recycle", "mdi:newspaper-variant-outline", "mdi:leaf", "mdi:broom", "mdi:washing-machine", "mdi:tools", "mdi:cart", "mdi:package-variant-closed", "mdi:flower"]],
  ["Feiern", ["mdi:cake-variant", "mdi:party-popper", "mdi:gift", "mdi:pine-tree", "mdi:egg-easter", "mdi:ring", "mdi:glass-cocktail", "mdi:balloon"]],
  ["Freizeit & Sport", ["mdi:soccer", "mdi:run", "mdi:bike", "mdi:swim", "mdi:dumbbell", "mdi:yoga", "mdi:tennis", "mdi:music", "mdi:movie-open", "mdi:drama-masks", "mdi:palette", "mdi:gamepad-variant"]],
  ["Gesundheit & Tiere", ["mdi:stethoscope", "mdi:tooth-outline", "mdi:pill", "mdi:hospital-box", "mdi:content-cut", "mdi:paw", "mdi:dog", "mdi:cat"]],
  ["Reisen & Unterwegs", ["mdi:beach", "mdi:airplane", "mdi:bag-suitcase", "mdi:car", "mdi:car-wrench", "mdi:train", "mdi:map-marker", "mdi:tent"]],
  ["Essen", ["mdi:silverware-fork-knife", "mdi:coffee", "mdi:grill", "mdi:pizza", "mdi:food-croissant", "mdi:glass-wine"]],
];
const ICONS = ICON_GROUPS.flatMap((g) => g[1]);
/* ---------- Eigene Symbole (hkal:mann, hkal:frau, hkal:paar) ---------- */
const HK_CUSTOM_ICONS = {
  mann: { path: "M7.9,8.4C7.9,5.3,9.6,3.2,12.2,3.2C14.3,3.2,15.6,4.2,16.1,5.6C16.3,6.3,16.2,7.3,16.1,8.4C16.1,10.9,14.3,12.9,12,12.9C9.7,12.9,7.9,10.9,7.9,8.4ZM8.7,8.3C8.8,10.4,10.2,12.1,12,12.1C13.8,12.1,15.2,10.3,15.3,8.1C14.4,7.9,13.3,7.3,12.6,6.3C11.6,7.4,9.9,8.1,8.7,8.3ZM3.4,21.6L3.4,19.9C3.4,16.9,6.1,14.7,9.6,14.1L12,17.4L14.4,14.1C17.9,14.7,20.6,16.9,20.6,19.9L20.6,21.6ZM11.1,15.9L11.3,17.3L10.4,20.6L12,22.2L13.6,20.6L12.7,17.3L12.9,15.9L11.1,15.9ZM11.5,16.4L12.5,16.4L12.3,17.5L13,20.4L12,21.4L11,20.4L11.7,17.5Z", keywords: ["mann", "er", "papa", "person"] },
  frau: { path: "M12,2.4C8.4,2.4,6.5,5,6.5,8.4L6.5,11.4C6.5,13.2,5.7,14.4,4.6,15.1C6.2,16,8.4,15.9,9.7,14.9L14.3,14.9C15.6,15.9,17.8,16,19.4,15.1C18.3,14.4,17.5,13.2,17.5,11.4L17.5,8.4C17.5,5,15.6,2.4,12,2.4ZM8.5,8.6C10.3,8.6,12.1,7.7,13.1,6.4C13.6,7.6,14.6,8.4,15.5,8.6C15.5,11.2,13.9,13.2,12,13.2C10.1,13.2,8.5,11.2,8.5,8.6ZM4.6,21.6L4.6,20.4C4.6,18.2,7,16.6,9.6,16.3C10.2,17.5,11,18.2,12,18.2C13,18.2,13.8,17.5,14.4,16.3C17,16.6,19.4,18.2,19.4,20.4L19.4,21.6Z", keywords: ["frau", "sie", "mama", "person"] },
  paar: { path: "M3.24,12.5C3.24,10.27,4.46,8.75,6.33,8.75C7.85,8.75,8.78,9.47,9.14,10.48C9.29,10.99,9.21,11.71,9.14,12.5C9.14,14.3,7.85,15.74,6.19,15.74C4.53,15.74,3.24,14.3,3.24,12.5ZM3.81,12.43C3.89,13.94,4.89,15.16,6.19,15.16C7.49,15.16,8.49,13.87,8.57,12.28C7.92,12.14,7.13,11.71,6.62,10.99C5.9,11.78,4.68,12.28,3.81,12.43ZM-0,22L-0,20.78C-0,18.62,1.94,17.03,4.46,16.6L6.19,18.98L7.92,16.6C10.44,17.03,12.38,18.62,12.38,20.78L12.38,22ZM5.54,17.9L5.69,18.91L5.04,21.28L6.19,22.43L7.34,21.28L6.69,18.91L6.84,17.9L5.54,17.9ZM5.83,18.26L6.55,18.26L6.41,19.05L6.91,21.14L6.19,21.86L5.47,21.14L5.97,19.05ZM18.67,8.18C16.08,8.18,14.71,10.05,14.71,12.5L14.71,14.66C14.71,15.95,14.13,16.82,13.34,17.32C14.49,17.97,16.08,17.9,17.01,17.18L20.33,17.18C21.26,17.9,22.85,17.97,24,17.32C23.21,16.82,22.63,15.95,22.63,14.66L22.63,12.5C22.63,10.05,21.26,8.18,18.67,8.18ZM16.15,12.64C17.45,12.64,18.74,11.99,19.46,11.06C19.82,11.92,20.54,12.5,21.19,12.64C21.19,14.51,20.04,15.95,18.67,15.95C17.3,15.95,16.15,14.51,16.15,12.64ZM13.34,22L13.34,21.14C13.34,19.55,15.07,18.4,16.94,18.19C17.37,19.05,17.95,19.55,18.67,19.55C19.39,19.55,19.97,19.05,20.4,18.19C22.27,18.4,24,19.55,24,21.14L24,22ZM12,6.25L11.65,5.95C10.45,4.85,9.65,4.15,9.65,3.25C9.65,2.55,10.2,2,10.9,2C11.3,2,11.7,2.2,12,2.5C12.3,2.2,12.7,2,13.1,2C13.8,2,14.35,2.55,14.35,3.25C14.35,4.15,13.55,4.85,12.35,5.95Z", keywords: ["paar", "wir", "beide", "familie", "liebe"] },
};
window.customIcons = window.customIcons || {};
if (!window.customIcons.hkal) {
  window.customIcons.hkal = {
    getIcon: async (name) => ({ path: HK_CUSTOM_ICONS[name]?.path || "", viewBox: "0 0 24 24" }),
    getIconList: async () => Object.entries(HK_CUSTOM_ICONS).map(([name, i]) => ({ name, keywords: i.keywords })),
  };
}
/* Passendes Symbol anhand des Titels (Reihenfolge = Vorrang) */
const KEYWORD_ICONS = [
  [/gelbe[rn]?\s*(sack|tonne)|wertstoff|verpackung|plastik/i, "mdi:recycle"],
  [/altpapier|papier(tonne|müll)?|blaue\s*tonne/i, "mdi:newspaper-variant-outline"],
  [/bio(tonne|müll|abfall)|grünschnitt|kompost/i, "mdi:leaf"],
  [/m[üu]ll|restm|abfall|tonne|sperrm/i, "mdi:trash-can"],
  [/geburtstag|birthday|b-?day/i, "mdi:cake-variant"],
  [/hochzeit|jahrestag|verlobung/i, "mdi:ring"],
  [/weihnacht|heiligabend|advent|nikolaus/i, "mdi:pine-tree"],
  [/ostern|oster/i, "mdi:egg-easter"],
  [/silvester|neujahr|party|feier|fest(\s|$)|grillfest/i, "mdi:party-popper"],
  [/feiertag/i, "mdi:flag"],
  [/zahnarzt|zahnreinigung|kieferorth/i, "mdi:tooth-outline"],
  [/tierarzt|hund|katze|gassi/i, "mdi:paw"],
  [/arzt|ärzt|praxis|klinik|krankenhaus|impf|untersuchung|physio|vorsorge|blutabnahme/i, "mdi:stethoscope"],
  [/friseur|frisör|haare/i, "mdi:content-cut"],
  [/flug|flughafen|abflug/i, "mdi:airplane"],
  [/urlaub|ferien|strand/i, "mdi:beach"],
  [/dienstreise|reise|hotel/i, "mdi:bag-suitcase"],
  [/zug|bahn/i, "mdi:train"],
  [/camping|zelt/i, "mdi:tent"],
  [/tüv|werkstatt|reifen|inspektion|ölwechsel/i, "mdi:car-wrench"],
  [/auto|fahrt|abholen|bringen/i, "mdi:car"],
  [/elternabend|elterngespräch|schule|kita|kindergarten|unterricht|klassen|zeugnis|prüfung|klausur/i, "mdi:school"],
  [/meeting|besprechung|standup|stand-up|jour fixe|review|workshop|call|teams|zoom|webex/i, "mdi:forum"],
  [/arbeit|büro|dienst|schicht|work|firma|homeoffice/i, "mdi:briefcase"],
  [/fußball|fussball|soccer/i, "mdi:soccer"],
  [/schwimm|hallenbad|freibad/i, "mdi:swim"],
  [/yoga|pilates/i, "mdi:yoga"],
  [/tennis|padel/i, "mdi:tennis"],
  [/joggen|laufen|lauftreff|marathon/i, "mdi:run"],
  [/fahrrad|radtour|rad(\s|$)/i, "mdi:bike"],
  [/training|sport|fitness|gym|turnen/i, "mdi:dumbbell"],
  [/kino|film/i, "mdi:movie-open"],
  [/theater|musical|oper/i, "mdi:drama-masks"],
  [/konzert|musik|chor|probe|klavier|gitarre/i, "mdi:music"],
  [/restaurant|essen|abendessen|mittagessen|brunch|frühstück/i, "mdi:silverware-fork-knife"],
  [/grill/i, "mdi:grill"],
  [/kaffee|café|cafe/i, "mdi:coffee"],
  [/einkauf|einkaufen|shopping|supermarkt|markt/i, "mdi:cart"],
  [/paket|lieferung|post/i, "mdi:package-variant-closed"],
  [/handwerker|reparatur|wartung|schornstein|heizung|monteur/i, "mdi:tools"],
  [/putz|reinig|staubsaug|fenster putzen/i, "mdi:broom"],
  [/wäsche|waschen/i, "mdi:washing-machine"],
  [/garten|rasen|pflanz|gießen|blumen/i, "mdi:flower"],
  [/bank|steuer|rechnung|versicherung|zahlung|miete|finanz/i, "mdi:bank"],
  [/geschenk/i, "mdi:gift"],
  [/baby|kinder|spielplatz|spielgruppe/i, "mdi:baby-face-outline"],
  [/besuch|oma|opa|eltern|familie/i, "mdi:home-heart"],
  [/privat|persönlich/i, "mdi:account"],
];
const iconFor = (text) => { for (const [re, ic] of KEYWORD_ICONS) if (re.test(text || "")) return ic; return ""; };
const WD_LONG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const WD_SHORT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const MONTHS_SHORT = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."];
const VIEWS = { list: "7 Tage", week: "Woche", month: "Monat" };

/* ---------- Hilfsfunktionen ---------- */
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const sod = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const parseYmd = (s) => { const [y, m, d] = String(s).slice(0, 10).split("-").map(Number); return new Date(y, m - 1, d); };
const overlaps = (ev, a, b) => ev.s < b && (ev.e > a || (ev.e <= ev.s && ev.s >= a));
const dayLong = (d) => `${WD_LONG[d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
const dayShort = (d) => `${d.getDate()}. ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
const hashIdx = (s, n) => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % n; };
const mondayOf = (d) => addDays(sod(d), -((d.getDay() + 6) % 7));

function rangeTitle(a, b) {
  const am = a.getMonth(), bm = b.getMonth(), ay = a.getFullYear(), by = b.getFullYear();
  if (+sod(a) === +sod(b)) return `${a.getDate()}. ${MONTHS_SHORT[am]} ${ay}`;
  if (ay !== by) return `${a.getDate()}. ${MONTHS_SHORT[am]} ${ay} – ${b.getDate()}. ${MONTHS_SHORT[bm]} ${by}`;
  if (am !== bm) return `${a.getDate()}. ${MONTHS_SHORT[am]} – ${b.getDate()}. ${MONTHS_SHORT[bm]} ${by}`;
  return `${a.getDate()}.–${b.getDate()}. ${MONTHS_SHORT[bm]} ${by}`;
}

function normEvent(cal, ev) {
  const st = ev.start || {}, en = ev.end || {};
  const allDay = !!(st.date && !st.dateTime);
  const s = allDay ? parseYmd(st.date).getTime() : new Date(st.dateTime ?? st.date ?? ev.start).getTime();
  let e;
  if (allDay) {
    e = en.date ? parseYmd(en.date).getTime() : addDays(new Date(s), 1).getTime();
    if (e <= s) e = addDays(new Date(s), 1).getTime();
  } else {
    e = new Date(en.dateTime ?? en.date ?? ev.end ?? s).getTime();
    if (!(e >= s)) e = s;
  }
  return {
    c: cal, s, e, a: allDay,
    t: ev.summary || "(ohne Titel)", l: ev.location || "", d: ev.description || "",
    u: ev.uid || "", r: ev.recurrence_id || "", rr: ev.rrule || "",
  };
}

/* ---------- Zwischenspeicher (localStorage, von allen Karten geteilt) ---------- */
class HkCache {
  constructor() {
    try { this.data = JSON.parse(localStorage.getItem(LS_CACHE)); } catch (_) { /* leer */ }
    if (!this.data || this.data.v !== 1) this.data = { v: 1, cals: {}, names: {} };
    this.data.names ||= {};
  }
  save() {
    this.prune();
    try { localStorage.setItem(LS_CACHE, JSON.stringify(this.data)); }
    catch (_) { this.prune(14); try { localStorage.setItem(LS_CACHE, JSON.stringify(this.data)); } catch (__) { /* voll */ } }
  }
  clear() { this.data = { v: 1, cals: {}, names: this.data.names || {} }; this.save(); }
  cal(id) { return (this.data.cals[id] ||= { ranges: [], ev: [] }); }
  has(id) { return !!this.data.cals[id]; }
  ids() { return Object.keys(this.data.cals); }
  count() { return Object.values(this.data.cals).reduce((n, c) => n + c.ev.length, 0); }
  lastUpdate(ids) {
    let t = 0;
    for (const id of ids) for (const r of this.data.cals[id]?.ranges || []) t = Math.max(t, r[2]);
    return t;
  }
  events(ids, a, b) {
    const out = [];
    for (const id of ids) for (const ev of this.data.cals[id]?.ev || []) if (overlaps(ev, a, b)) out.push(ev);
    return out;
  }
  status(id, a, b, maxAge) {
    const rs = (this.data.cals[id]?.ranges || []).filter((r) => r[1] > a && r[0] < b).sort((x, y) => x[0] - y[0]);
    let pos = a, fresh = true;
    for (const r of rs) {
      if (r[0] > pos) break;
      pos = Math.max(pos, r[1]);
      if (Date.now() - r[2] > maxAge) fresh = false;
      if (pos >= b) break;
    }
    const covered = pos >= b;
    return { covered, fresh: covered && fresh };
  }
  put(id, a, b, events) {
    const c = this.cal(id);
    c.ev = c.ev.filter((ev) => !overlaps(ev, a, b)).concat(events);
    const rs = [];
    for (const r of c.ranges) {
      if (r[1] <= a || r[0] >= b) { rs.push(r); continue; }
      if (r[0] < a) rs.push([r[0], a, r[2]]);
      if (r[1] > b) rs.push([b, r[1], r[2]]);
    }
    rs.push([a, b, Date.now()]);
    c.ranges = rs;
  }
  remove(id, ev) {
    const c = this.data.cals[id];
    if (c) c.ev = c.ev.filter((x) => !(x.u === ev.u && x.r === ev.r && x.s === ev.s));
  }
  prune(days = 60) {
    const lim = Date.now() - days * DAY, max = Date.now() + 400 * DAY;
    for (const c of Object.values(this.data.cals)) {
      c.ev = c.ev.filter((e) => e.e >= lim && e.s <= max);
      c.ranges = c.ranges.filter((r) => r[1] > lim && r[0] < max);
    }
  }
}
const CACHE = new HkCache();
const INFLIGHT = new Map();

/* =========================== Karte =========================== */
class HaKalenderCard extends HTMLElement {
  static getConfigElement() { return document.createElement("ha-kalender-card-editor"); }
  static getStubConfig() { return { days: 7, view: "list" }; }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._view = null;
    this._anchor = sod(new Date());
    this._sel = sod(new Date()).getTime();
    this._loading = false;
    this._error = "";
    this._evRef = [];
    this._lastInteract = Date.now();
    try { this._saved = JSON.parse(localStorage.getItem(LS_SETTINGS)) || null; } catch (_) { this._saved = null; }
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    this._onVis = () => this._visibility();
    this._onSettings = (e) => {
      if (e.detail === this._saved) return;
      this._saved = e.detail;
      this._view = null;
      this._render();
      this._ensure();
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Ungültige Konfiguration");
    this._config = { ...config };
    this._view = null;
    this._render(); // sofort aus dem Zwischenspeicher anzeigen – ohne auf hass zu warten
    if (this._hass) this._ensure();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (!this._config) return;
    const key = this._hassKey();
    if (first) this._syncUserData();
    if (key !== this._hkey) {
      this._hkey = key;
      let changed = false;
      for (const id of this._calendarIds()) {
        const n = hass.states[id]?.attributes?.friendly_name;
        if (n && CACHE.data.names[id] !== n) { CACHE.data.names[id] = n; changed = true; }
      }
      if (changed) CACHE.save();
      this._render();
    }
    if (first) this._ensure();
  }

  connectedCallback() {
    document.addEventListener("visibilitychange", this._onVis);
    window.addEventListener("ha-kalender-settings", this._onSettings);
    this._timer = setInterval(() => this._tick(), 60000);
    this._day = ymd(new Date());
    if (this._config) { this._render(); this._ensure(); }
  }

  disconnectedCallback() {
    document.removeEventListener("visibilitychange", this._onVis);
    window.removeEventListener("ha-kalender-settings", this._onSettings);
    clearInterval(this._timer);
    this._closeDialog();
  }

  getCardSize() { return 7; }
  getGridOptions() { return { columns: 12, min_columns: 6, min_rows: 4 }; }

  /* ---------- Einstellungen ---------- */
  _s() {
    const c = this._config || {}, sv = this._saved || {};
    const pick = (k, ck, def) => sv[k] ?? c[ck ?? k] ?? def;
    return {
      title: pick("title", "title", ""),
      view: VIEWS[pick("view", "view", "list")] ? pick("view", "view", "list") : "list",
      days: Math.min(14, Math.max(1, +pick("days", "days", 7) || 7)),
      show_empty: !!((sv.v >= 2 ? sv.show_empty : undefined) ?? c.show_empty_days ?? false),
      allday_default: !!pick("allday_default", "allday_default", true),
      refresh: Math.max(1, +pick("refresh", "refresh_minutes", 5) || 5),
      default_calendar: pick("default_calendar", "default_calendar", ""),
      auto_icons: !!pick("auto_icons", "auto_icons", true),
    };
  }

  _cfgCals() {
    const out = {};
    for (const x of [].concat(this._config?.calendars || [])) {
      const o = typeof x === "string" ? { entity: x } : x;
      if (o?.entity) out[o.entity] = o;
    }
    return out;
  }

  _calendarIds() {
    const ids = new Set(Object.keys(this._cfgCals()));
    if (this._hass) {
      for (const id of Object.keys(this._hass.states)) if (id.startsWith("calendar.")) ids.add(id);
    } else {
      for (const id of CACHE.ids()) ids.add(id);
    }
    for (const id of Object.keys(this._saved?.calendars || {})) ids.add(id);
    return [...ids].sort((a, b) => this._cal(a).name.localeCompare(this._cal(b).name, "de"));
  }

  _cal(id, src) {
    const saved = (src ?? this._saved)?.calendars;
    const cfg = this._cfgCals();
    const cfgIds = Object.keys(cfg);
    const sv = saved?.[id] || {}, cf = cfg[id] || {};
    const friendly = this._hass?.states[id]?.attributes?.friendly_name || CACHE.data.names[id];
    return {
      id,
      show: saved ? !!sv.show : cfgIds.length ? !!cfg[id] : true,
      color: sv.color || cf.color || PALETTE[hashIdx(id, PALETTE.length)],
      icon: sv.icon || cf.icon || iconFor(`${sv.name || cf.name || ""} ${friendly || ""} ${id}`) || "mdi:calendar",
      name: sv.name || cf.name || friendly || id.replace(/^calendar\./, ""),
      friendly: friendly || id,
      features: this._hass?.states[id]?.attributes?.supported_features ?? 0,
      exists: this._hass ? !!this._hass.states[id] : true,
    };
  }

  _activeIds() {
    return this._calendarIds().filter((id) => { const c = this._cal(id); return c.show && c.exists; });
  }

  _hassKey() {
    const h = this._hass;
    const ids = Object.keys(h.states).filter((id) => id.startsWith("calendar."));
    return [h.themes?.darkMode ? 1 : 0, ...ids.map((id) => `${id}:${h.states[id].attributes.friendly_name}:${h.states[id].attributes.supported_features}`)].join("|");
  }

  async _syncUserData() {
    try {
      const res = await this._hass.callWS({ type: "frontend/get_user_data", key: UD_KEY });
      const remote = res?.value;
      const local = this._saved;
      if (remote && (!local || (remote.u || 0) > (local.u || 0))) {
        this._saved = remote;
        localStorage.setItem(LS_SETTINGS, JSON.stringify(remote));
        this._view = null;
        this._render();
        this._ensure();
      } else if (local && (!remote || (local.u || 0) > (remote.u || 0))) {
        await this._hass.callWS({ type: "frontend/set_user_data", key: UD_KEY, value: local });
      }
    } catch (_) { /* nur lokal speichern */ }
  }

  async _saveSettings(s) {
    s.u = Date.now();
    this._saved = s;
    try { localStorage.setItem(LS_SETTINGS, JSON.stringify(s)); } catch (_) { /* voll */ }
    window.dispatchEvent(new CustomEvent("ha-kalender-settings", { detail: s }));
    try { await this._hass?.callWS({ type: "frontend/set_user_data", key: UD_KEY, value: s }); } catch (_) { /* nur lokal */ }
  }

  /* ---------- Zeitraum & Laden ---------- */
  _curView() { return this._view || this._s().view; }

  _range() {
    const v = this._curView();
    if (v === "month") {
      const first = new Date(this._anchor.getFullYear(), this._anchor.getMonth(), 1);
      const start = mondayOf(first);
      const dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      const weeks = Math.ceil((((first.getDay() + 6) % 7) + dim) / 7);
      return [start, addDays(start, weeks * 7)];
    }
    const start = sod(this._anchor);
    return [start, addDays(start, v === "week" ? 7 : this._s().days)];
  }

  async _ensure(force = false) {
    if (!this._hass || !this._config) return;
    const [a, b] = this._range().map((d) => d.getTime());
    const maxAge = this._s().refresh * 60000;
    const ids = this._activeIds();
    const need = ids.filter((id) => force || !CACHE.status(id, a, b, maxAge).fresh);
    if (!need.length) return;
    const fa = addDays(new Date(a), -7).getTime();
    const fb = addDays(new Date(b), 35).getTime();
    const before = this._sig();
    this._loading = true;
    this._renderFoot();
    const res = await Promise.allSettled(need.map((id) => this._fetch(id, fa, fb)));
    this._loading = false;
    const failed = res.filter((r) => r.status === "rejected");
    this._error = failed.length ? (failed[0].reason?.message || failed[0].reason?.error || "Kalenderserver nicht erreichbar") : "";
    CACHE.save();
    if (this._sig() !== before) this._render();
    else this._renderFoot();
  }

  _fetch(id, a, b) {
    const key = `${id}|${a}|${b}`;
    if (INFLIGHT.has(key)) return INFLIGHT.get(key);
    const url = `calendars/${encodeURIComponent(id)}?start=${encodeURIComponent(new Date(a).toISOString())}&end=${encodeURIComponent(new Date(b).toISOString())}`;
    const p = this._hass.callApi("GET", url)
      .then((list) => CACHE.put(id, a, b, (list || []).map((e) => normEvent(id, e))))
      .finally(() => INFLIGHT.delete(key));
    INFLIGHT.set(key, p);
    return p;
  }

  _sig() {
    const [a, b] = this._range().map((d) => d.getTime());
    return JSON.stringify(CACHE.events(this._activeIds(), a, b));
  }

  _tick() {
    const today = ymd(new Date());
    const idle = Date.now() - this._lastInteract > 10 * 60000;
    if (idle && !this._dlg && (this._view || +sod(this._anchor) !== +sod(new Date()))) {
      this._resetToToday();
    } else if (today !== this._day) {
      this._day = today;
      if (+sod(this._anchor) === +addDays(sod(new Date()), -1)) this._anchor = sod(new Date());
      this._render();
    } else if (new Date().getMinutes() % 5 === 0) {
      this._render();
    }
    if (document.visibilityState !== "hidden") this._ensure();
  }

  _visibility() {
    if (document.visibilityState === "hidden") { this._hiddenAt = Date.now(); return; }
    if (this._hiddenAt && Date.now() - this._hiddenAt > 5 * 60000 && !this._dlg) this._resetToToday();
    else this._render();
    this._ensure();
  }

  _resetToToday() {
    this._view = null;
    this._anchor = sod(new Date());
    this._sel = this._anchor.getTime();
    this._day = ymd(new Date());
    this._lastInteract = Date.now();
    this._render();
    this._ensure();
  }

  /* ---------- Bedienung ---------- */
  _onClick(e) {
    this._lastInteract = Date.now();
    const el = e.target.closest("[data-act],[data-ev],[data-day],[data-view]");
    if (!el) return;
    if (el.dataset.ev !== undefined) return this._openEvent(this._evRef[+el.dataset.ev]);
    if (el.dataset.view) {
      this._view = el.dataset.view;
      if (this._view === "month") {
        const d = new Date(this._sel);
        this._anchor = new Date(d.getFullYear(), d.getMonth(), 1);
      } else {
        this._anchor = sod(new Date());
        this._sel = this._anchor.getTime();
      }
      this._render();
      return this._ensure();
    }
    if (el.dataset.day) {
      this._sel = +el.dataset.day;
      const d = new Date(this._sel);
      if (d.getMonth() !== this._anchor.getMonth()) this._anchor = new Date(d.getFullYear(), d.getMonth(), 1);
      this._render();
      return this._ensure();
    }
    const act = el.dataset.act;
    const v = this._curView();
    if (act === "prev" || act === "next") {
      const dir = act === "prev" ? -1 : 1;
      if (v === "month") {
        this._anchor = new Date(this._anchor.getFullYear(), this._anchor.getMonth() + dir, 1);
        const today = sod(new Date());
        this._sel = (today.getMonth() === this._anchor.getMonth() && today.getFullYear() === this._anchor.getFullYear() ? today : this._anchor).getTime();
      } else {
        this._anchor = addDays(this._anchor, dir * (v === "week" ? 7 : this._s().days));
        this._sel = this._anchor.getTime();
      }
      this._render();
      this._ensure();
    } else if (act === "today") {
      this._anchor = sod(new Date());
      this._sel = this._anchor.getTime();
      this._render();
      this._ensure();
    } else if (act === "refresh") {
      this._ensure(true);
    } else if (act === "settings") {
      this._openSettings();
    } else if (act === "add") {
      this._openCreate();
    }
  }

  /* ---------- Darstellung ---------- */
  _render() {
    if (!this._config) return;
    const s = this._s();
    const v = this._curView();
    const [a, b] = this._range();
    const ids = this._activeIds();
    const events = CACHE.events(ids, a.getTime(), b.getTime());
    const cals = Object.fromEntries(ids.map((id) => [id, this._cal(id)]));
    this._evRef = [];
    const hasData = ids.some((id) => CACHE.has(id));

    let title, sub;
    if (v === "month") {
      title = `${MONTHS[this._anchor.getMonth()]} ${this._anchor.getFullYear()}`;
      sub = s.title || "Monatsübersicht";
    } else {
      title = rangeTitle(a, addDays(b, -1));
      const isToday = +a === +sod(new Date());
      sub = s.title || (isToday ? (v === "week" ? "Diese Woche" : `Nächste ${s.days} Tage`) : v === "week" ? "Wochenübersicht" : "Übersicht");
    }

    let body;
    if (!this._hass && !hasData) body = this._skeleton();
    else if (this._hass && !this._calendarIds().length) body = `<div class="empty"><ha-icon icon="mdi:calendar-remove"></ha-icon><div>In Home Assistant wurde noch kein Kalender gefunden.<br>Füge z. B. CalDAV, Google oder „Lokaler Kalender“ unter Geräte &amp; Dienste hinzu.</div></div>`;
    else if (this._hass && !ids.length) body = `<div class="empty"><ha-icon icon="mdi:calendar-check"></ha-icon><div>Kein Kalender ausgewählt.</div><button class="pill acc" data-act="settings">Kalender auswählen</button></div>`;
    else if (!hasData) body = this._skeleton();
    else if (v === "month") body = this._renderMonth(a, b, events, cals);
    else if (v === "week") body = this._renderWeek(a, events, cals);
    else body = this._renderList(a, s.days, events, cals, s.show_empty);

    const canCreate = ids.some((id) => cals[id].features & 1);
    const dark = !!this._hass?.themes?.darkMode;
    const mh = this._config.max_height;
    const old = this.shadowRoot.querySelector(".body");
    const scroll = old ? old.scrollTop : 0;
    const today0 = sod(new Date());
    const isNow = v === "month" ? (this._anchor.getMonth() === today0.getMonth() && this._anchor.getFullYear() === today0.getFullYear()) : +a === +today0;
    const sameView = this._lastView === `${v}|${+a}`;
    this._lastView = `${v}|${+a}`;

    this.shadowRoot.innerHTML = `<style>${CARD_CSS}</style>
      <ha-card class="${dark ? "dark" : ""}">
        <div class="hd">
          <div class="htext" data-act="today" title="Zurück zu heute"><div class="title">${esc(title)}</div><div class="sub">${esc(sub)}</div></div>
          ${canCreate ? `<button class="ib add" data-act="add" title="Neuer Termin"><ha-icon icon="mdi:plus"></ha-icon></button>` : ""}
          <button class="ib gear" data-act="settings" title="Einstellungen"><ha-icon icon="mdi:cog"></ha-icon></button>
        </div>
        <div class="bar">
          <button class="ib" data-act="prev" title="${v === "month" ? "Vorheriger Monat" : "Vorherige Woche"}"><ha-icon icon="mdi:chevron-left"></ha-icon></button>
          <button class="ib" data-act="next" title="${v === "month" ? "Nächster Monat" : "Nächste Woche"}"><ha-icon icon="mdi:chevron-right"></ha-icon></button>
          ${isNow ? "" : `<button class="back" data-act="today" title="Zurück zu heute"><ha-icon icon="mdi:calendar-today"></ha-icon></button>`}
          <span class="sp"></span>
          <div class="seg">
            ${[["month", "mdi:view-module", "Monat"], ["week", "mdi:view-week", "Woche"], ["list", "mdi:view-agenda", "7 Tage"]]
              .map(([k, ic, t]) => `<button data-view="${k}" class="${v === k ? "on" : ""}" title="${t}"><ha-icon icon="${ic}"></ha-icon></button>`).join("")}
          </div>
        </div>
        <div class="body v-${v}" ${mh ? `style="max-height:${esc(typeof mh === "number" ? mh + "px" : mh)}"` : ""}>${body}</div>
        <div class="ft"></div>
      </ha-card>`;
    if (sameView) { const nb = this.shadowRoot.querySelector(".body"); if (nb) nb.scrollTop = scroll; }
    this._renderFoot();
  }

  _renderFoot() {
    const ft = this.shadowRoot.querySelector(".ft");
    if (!ft) return;
    const t = CACHE.lastUpdate(this._activeIds());
    let txt;
    if (this._loading) txt = "Aktualisiere …";
    else if (this._error) txt = `Offline – gespeicherte Termine${t ? ` von ${new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}` : ""}`;
    else if (t) txt = `Aktualisiert ${+sod(new Date(t)) === +sod(new Date()) ? "" : dayShort(new Date(t)) + ", "}${new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}`;
    else txt = this._hass ? "" : "Verbinde …";
    ft.innerHTML = `<span class="${this._error ? "warn" : ""}">${this._error ? '<ha-icon icon="mdi:cloud-off-outline"></ha-icon>' : ""}${esc(txt)}</span>
      <button class="ib xs ${this._loading ? "spin" : ""}" data-act="refresh" title="Jetzt aktualisieren"><ha-icon icon="mdi:refresh"></ha-icon></button>`;
  }

  _skeleton() {
    return `<div class="skel">${[0, 1, 2].map(() => `<div class="sk-h"></div><div class="sk-r"></div><div class="sk-r short"></div>`).join("")}</div>`;
  }

  _dayEvents(events, d) {
    const a = d.getTime(), b = addDays(d, 1).getTime();
    return events.filter((ev) => overlaps(ev, a, b)).sort((x, y) => {
      const xa = x.a || (x.s < a && x.e > b) ? 0 : 1, ya = y.a || (y.s < a && y.e > b) ? 0 : 1;
      return xa - ya || x.s - y.s || x.t.localeCompare(y.t);
    });
  }

  _evIcon(ev, cal) { return (this._s().auto_icons && iconFor(ev.t)) || cal.icon; }

  _ref(ev) { this._evRef.push(ev); return this._evRef.length - 1; }

  _timeCol(ev, d) {
    const a = d.getTime(), b = addDays(d, 1).getTime();
    if (ev.a || (ev.s <= a && ev.e >= b)) {
      const n = Math.round((ev.e - ev.s) / DAY);
      const k = Math.round((a - sod(new Date(ev.s)).getTime()) / DAY) + 1;
      return { all: true, html: `<div class="tm ad">Ganztägig${n > 1 ? `<span>Tag ${k}/${n}</span>` : ""}</div>` };
    }
    const sIn = ev.s >= a, eIn = ev.e <= b;
    if (sIn && eIn) return { html: `<div class="tm"><b>${hm(new Date(ev.s))}</b>${ev.e > ev.s ? `<span>${hm(new Date(ev.e))}</span>` : ""}</div>` };
    if (sIn) return { html: `<div class="tm"><b>${hm(new Date(ev.s))}</b><span>mehrtägig</span></div>` };
    return { html: `<div class="tm"><span>bis</span><b>${hm(new Date(ev.e))}</b></div>` };
  }

  _evRow(ev, d, cal) {
    const now = Date.now();
    const tc = this._timeCol(ev, d);
    const past = !tc.all && ev.e < now && ev.e > 0;
    const running = !tc.all && ev.s <= now && ev.e > now;
    const subs = [ev.l, cal.name].filter(Boolean).map(esc).join(" · ");
    return `<button class="ev${past ? " past" : ""}${running ? " now" : ""}${tc.all ? " allday" : ""}" data-ev="${this._ref(ev)}" style="--c:${esc(cal.color)}">
      ${tc.html}
      <div class="ico"><ha-icon icon="${esc(this._evIcon(ev, cal))}"></ha-icon></div>
      <div class="txt"><div class="tt">${esc(ev.t)}${running ? '<span class="live">jetzt</span>' : ""}</div><div class="es">${subs}</div></div>
    </button>`;
  }

  _dayBlock(d, events, cals, showEmpty) {
    const list = this._dayEvents(events, d);
    if (!list.length && !showEmpty) return "";
    const today = sod(new Date());
    const diff = Math.round((d - today) / DAY);
    const tag = diff === 0 ? "Heute" : diff === 1 ? "Morgen" : "";
    const we = d.getDay() === 0 || d.getDay() === 6;
    return `<div class="day${diff === 0 ? " today" : ""}${diff < 0 ? " pastday" : ""}${we ? " we" : ""}">
      <div class="dh"><span class="wd">${WD_LONG[d.getDay()]}</span>${tag ? `<span class="tag">${tag}</span>` : ""}<span class="dt">${d.getDate()}. ${MONTHS[d.getMonth()]}</span></div>
      ${list.length ? `<div class="evs">${list.map((ev) => this._evRow(ev, d, cals[ev.c])).join("")}</div>` : `<div class="free">Keine Termine</div>`}
    </div>`;
  }

  _renderList(a, days, events, cals, showEmpty) {
    let html = "";
    for (let i = 0; i < days; i++) html += this._dayBlock(addDays(a, i), events, cals, showEmpty);
    if (!html) {
      const isToday = +sod(a) === +sod(new Date());
      const txt = isToday ? `Keine Termine in den nächsten ${days} Tagen.` : `Keine Termine vom ${rangeTitle(a, addDays(a, days - 1))}.`;
      html = `<div class="empty"><ha-icon icon="mdi:calendar-check-outline"></ha-icon><div>${esc(txt)}</div></div>`;
    }
    return html;
  }

  _renderWeek(a, events, cals) {
    const today = +sod(new Date());
    let cols = "";
    for (let i = 0; i < 7; i++) {
      const d = addDays(a, i);
      const list = this._dayEvents(events, d);
      const chips = list.map((ev) => {
        const c = cals[ev.c];
        const tc = this._timeCol(ev, d);
        const time = tc.all ? "" : ev.s >= d.getTime() ? hm(new Date(ev.s)) : "bis " + hm(new Date(ev.e));
        return `<button class="chip${tc.all ? " allday" : ""}${!tc.all && ev.e < Date.now() ? " past" : ""}" data-ev="${this._ref(ev)}" style="--c:${esc(c.color)}">
          ${time ? `<span class="ct"><ha-icon icon="${esc(this._evIcon(ev, c))}"></ha-icon>${time}</span>` : `<ha-icon icon="${esc(this._evIcon(ev, c))}"></ha-icon>`}<span class="cn">${esc(ev.t)}</span></button>`;
      }).join("");
      const we = d.getDay() === 0 || d.getDay() === 6;
      cols += `<div class="col${+d === today ? " today" : ""}${we ? " we" : ""}${+d < today ? " pastday" : ""}">
        <div class="ch"><span>${WD_SHORT[d.getDay()]}</span><b>${d.getDate()}</b></div>
        <div class="cevs">${chips || '<div class="none">–</div>'}</div></div>`;
    }
    return `<div class="week">${cols}</div>`;
  }

  _renderMonth(a, b, events, cals) {
    const today = +sod(new Date());
    const month = this._anchor.getMonth();
    const n = Math.round((b - a) / DAY);
    let cells = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((w) => `<div class="wdh">${w}</div>`).join("");
    let sel = this._sel;
    const selD = new Date(sel);
    if (selD < a || selD >= b || selD.getMonth() !== month) sel = (today >= +a && today < +b && new Date(today).getMonth() === month ? today : +new Date(this._anchor.getFullYear(), month, 1));
    for (let i = 0; i < n; i++) {
      const d = addDays(a, i);
      const list = this._dayEvents(events, d);
      const max = 3;
      const chips = list.slice(0, max).map((ev) => `<span class="mc${ev.a ? " allday" : ""}" style="--c:${esc(cals[ev.c].color)}"><span>${esc(ev.t)}</span></span>`).join("");
      const more = list.length > max ? `<span class="more">+${list.length - max}</span>` : "";
      cells += `<button class="cell${d.getMonth() !== month ? " out" : ""}${+d === today ? " today" : ""}${+d === sel ? " sel" : ""}${d.getDay() === 0 || d.getDay() === 6 ? " we" : ""}" data-day="${+d}">
        <span class="n">${d.getDate()}</span><span class="mcs">${chips}${more}</span></button>`;
    }
    const selDay = new Date(sel);
    return `<div class="mgrid">${cells}</div><div class="msel">${this._dayBlock(selDay, events, cals, true)}</div>`;
  }

  /* ====================== Dialoge ====================== */
  _openDialog(kind, state) {
    this._closeDialog();
    const dlg = document.createElement("ha-kalender-dialog");
    dlg.handler = (type, e) => this._dlgEvent(type, e);
    dlg.onclose = () => { if (this._dlg === dlg) this._dlg = null; };
    this._dlg = dlg;
    this._dlgKind = kind;
    this._dlgState = state;
    document.body.appendChild(dlg);
    this._renderDialog();
  }

  _closeDialog() {
    if (this._dlg) { const d = this._dlg; this._dlg = null; d.remove(); }
  }

  _renderDialog() {
    if (!this._dlg) return;
    const k = this._dlgKind;
    const html = k === "settings" ? this._settingsHtml() : k === "event" ? this._eventHtml() : this._createHtml();
    this._dlg.render(html, !!this._hass?.themes?.darkMode);
  }

  _dlgEvent(type, e) {
    this._lastInteract = Date.now();
    const el = e.target.closest?.("[data-act],[data-k],[data-f]");
    if (!el) return;
    if (type === "click") {
      const act = el.dataset.act;
      if (!act) return;
      if (act === "close") return this._closeDialog();
      if (this._dlgKind === "settings") return this._settingsAct(act, el);
      if (this._dlgKind === "event") return this._eventAct(act, el);
      if (this._dlgKind === "create") return this._createAct(act, el);
      return;
    }
    // input / change
    if (this._dlgKind === "settings") this._settingsInput(el, type);
    else if (this._dlgKind === "create") this._createInput(el, type);
  }

  /* ---------- Einstellungen ---------- */
  _openSettings() {
    if (!this._hass) return;
    const s = this._s();
    const cals = {};
    for (const id of this._calendarIds()) {
      const c = this._cal(id);
      cals[id] = { show: c.show, color: c.color, icon: c.icon, name: (this._saved?.calendars?.[id]?.name) || (this._cfgCals()[id]?.name) || "" };
    }
    this._openDialog("settings", { draft: { ...s, calendars: cals }, open: null, msg: "" });
  }

  _settingsHtml() {
    const { draft, open, msg } = this._dlgState;
    const ids = Object.keys(draft.calendars).sort((a, b) => this._cal(a, draft).name.localeCompare(this._cal(b, draft).name, "de"));
    const rows = ids.map((id) => {
      const c = draft.calendars[id];
      const info = this._cal(id, draft);
      const isOpen = open === id;
      return `<div class="cal${c.show ? "" : " off"}${isOpen ? " open" : ""}" style="--c:${esc(c.color)}">
        <div class="crow">
          <label class="tg"><input type="checkbox" data-k="show" data-id="${esc(id)}" ${c.show ? "checked" : ""}><span></span></label>
          <button class="cico" data-act="expand" data-id="${esc(id)}" title="Farbe &amp; Symbol"><ha-icon icon="${esc(c.icon)}"></ha-icon></button>
          <div class="cname" data-act="expand" data-id="${esc(id)}"><b>${esc(c.name || info.friendly)}</b><span>${esc(id)}${info.features & 1 ? "" : " · nur lesen"}${info.exists ? "" : " · nicht gefunden"}</span></div>
          <button class="ib sm" data-act="expand" data-id="${esc(id)}" title="Bearbeiten"><ha-icon icon="${isOpen ? "mdi:chevron-up" : "mdi:palette-outline"}"></ha-icon></button>
        </div>
        ${isOpen ? `<div class="cedit">
          <label class="f">Anzeigename<input data-k="name" data-id="${esc(id)}" value="${esc(c.name)}" placeholder="${esc(info.friendly)}"></label>
          <div class="lbl">Farbe</div>
          <div class="sws">${PALETTE.map((p) => `<button class="sw${p.toLowerCase() === String(c.color).toLowerCase() ? " on" : ""}" style="--s:${p}" data-act="color" data-id="${esc(id)}" data-color="${p}"></button>`).join("")}
            <label class="sw custom" title="Eigene Farbe"><input type="color" data-k="color" data-id="${esc(id)}" value="${esc(/^#[0-9a-f]{6}$/i.test(c.color) ? c.color : "#4a9eed")}"><ha-icon icon="mdi:eyedropper"></ha-icon></label></div>
          <div class="lbl">Symbol</div>
          ${ICON_GROUPS.map(([g, list]) => `<div class="ig">${g}</div><div class="icons">${list.map((i) => `<button class="icb${i === c.icon ? " on" : ""}" data-act="icon" data-id="${esc(id)}" data-icon="${i}" title="${i}"><ha-icon icon="${i}"></ha-icon></button>`).join("")}</div>`).join("")}
          <label class="f">Eigenes Symbol (z. B. mdi:tennis)<input data-k="icon" data-id="${esc(id)}" value="${esc(c.icon)}" list="hk-icons"></label>
        </div>` : ""}
      </div>`;
    }).join("");
    const writable = ids.filter((id) => draft.calendars[id].show && (this._cal(id).features & 1));
    const o = (val, cur, label) => `<option value="${esc(val)}" ${String(val) === String(cur) ? "selected" : ""}>${esc(label)}</option>`;
    return `
      <div class="dh"><div class="badge"><ha-icon icon="mdi:cog"></ha-icon></div><h2>Einstellungen</h2>
        <button class="ib" data-act="close" title="Schließen"><ha-icon icon="mdi:close"></ha-icon></button></div>
      <div class="body">
        <div class="box"><div class="sh"><ha-icon icon="mdi:calendar-multiple"></ha-icon><b>Kalender</b><span>Auswählen, Farbe und Symbol festlegen</span></div>
          ${rows || '<div class="desc">Keine Kalender gefunden.</div>'}
        </div>
        <div class="box"><div class="sh"><ha-icon icon="mdi:calendar-plus"></ha-icon><b>Neue Termine</b><span>Vorauswahl beim Tippen auf +</span></div>
          <div class="grid2">
            <label class="f">Standard-Kalender<select data-f="default_calendar">${o("", draft.default_calendar, "Erster beschreibbarer")}${writable.map((id) => o(id, draft.default_calendar, draft.calendars[id].name || this._cal(id).friendly)).join("")}</select></label>
            <label class="check"><input type="checkbox" data-f="allday_default" ${draft.allday_default ? "checked" : ""}> Standardmäßig ganztägig</label>
          </div>
          ${writable.length ? "" : '<p class="desc">Keiner der ausgewählten Kalender erlaubt neue Termine.</p>'}
        </div>
        <div class="box"><div class="sh"><ha-icon icon="mdi:tune-variant"></ha-icon><b>Anzeige</b></div>
          <div class="grid2">
            <label class="f">Standard-Ansicht<select data-f="view">${o("list", draft.view, "7-Tage-Liste")}${o("week", draft.view, "Woche (Spalten)")}${o("month", draft.view, "Monat")}</select></label>
            <label class="f">Tage in der Liste<input type="number" min="1" max="14" data-f="days" value="${esc(draft.days)}"></label>
            <label class="f">Überschrift (optional)<input data-f="title" value="${esc(draft.title)}" placeholder="z. B. Familienkalender"></label>
            <label class="f">Aktualisieren alle<span class="suffix"><input type="number" min="1" max="120" data-f="refresh" value="${esc(draft.refresh)}"><i>Min.</i></span></label>
            <label class="check"><input type="checkbox" data-f="show_empty" ${draft.show_empty ? "checked" : ""}> Tage ohne Termine anzeigen</label>
            <label class="check wide"><input type="checkbox" data-f="auto_icons" ${draft.auto_icons ? "checked" : ""}> Passendes Symbol je Termin (z. B. 🎂 Geburtstag, 🗑️ Müll, 🩺 Arzt) – sonst das Kalender-Symbol</label>
          </div>
        </div>
        <div class="box"><div class="sh"><ha-icon icon="mdi:database-clock-outline"></ha-icon><b>Zwischenspeicher</b></div>
          <p class="desc">Termine werden auf diesem Gerät gespeichert und beim Öffnen sofort angezeigt. Die Aktualisierung vom Kalenderserver läuft im Hintergrund. Gespeichert: ${CACHE.count()} Termine.</p>
          <button class="btn sec" data-act="clearcache"><ha-icon icon="mdi:delete-sweep-outline"></ha-icon>Leeren und neu laden</button>
        </div>
        <datalist id="hk-icons">${ICONS.map((i) => `<option value="${i}">`).join("")}</datalist>
      </div>
      <div class="df"><span class="msg">${esc(msg)}</span><span class="ver">v${HK_VERSION}</span>
        <button class="btn sec" data-act="close">Abbrechen</button>
        <button class="btn prim" data-act="save">Speichern</button></div>`;
  }

  _settingsAct(act, el) {
    const st = this._dlgState;
    const id = el.dataset.id;
    if (act === "expand") { st.open = st.open === id ? null : id; return this._renderDialog(); }
    if (act === "color") { st.draft.calendars[id].color = el.dataset.color; return this._renderDialog(); }
    if (act === "icon") { st.draft.calendars[id].icon = el.dataset.icon; return this._renderDialog(); }
    if (act === "clearcache") {
      CACHE.clear();
      st.msg = "Zwischenspeicher geleert.";
      this._renderDialog();
      this._render();
      return this._ensure(true);
    }
    if (act === "save") {
      const d = st.draft;
      const out = {
        view: d.view, days: Math.min(14, Math.max(1, +d.days || 7)), title: d.title || "",
        v: 2, refresh: Math.max(1, +d.refresh || 5), show_empty: !!d.show_empty, allday_default: !!d.allday_default, auto_icons: !!d.auto_icons, default_calendar: d.default_calendar || "",
        calendars: {},
      };
      for (const [cid, c] of Object.entries(d.calendars)) out.calendars[cid] = { show: !!c.show, color: c.color, icon: c.icon || "mdi:calendar", ...(c.name ? { name: c.name } : {}) };
      this._saveSettings(out);
      this._closeDialog();
      this._view = null;
      this._render();
      this._ensure();
    }
  }

  _settingsInput(el, type) {
    const d = this._dlgState.draft;
    if (el.dataset.k) {
      const c = d.calendars[el.dataset.id];
      const k = el.dataset.k;
      if (k === "show") { c.show = el.checked; this._renderDialog(); }
      else if (k === "color") { c.color = el.value; if (type === "change") this._renderDialog(); else el.closest(".cal")?.style.setProperty("--c", el.value); }
      else if (k === "icon") { c.icon = el.value.trim(); const ic = el.closest(".cal")?.querySelector(".cico ha-icon"); if (ic && /^\w+:[\w-]+$/.test(c.icon)) ic.setAttribute("icon", c.icon); }
      else if (k === "name") c.name = el.value;
    } else if (el.dataset.f) {
      const f = el.dataset.f;
      d[f] = el.type === "checkbox" ? el.checked : el.value;
    }
  }

  /* ---------- Termin-Details ---------- */
  _openEvent(ev) {
    if (!ev) return;
    this._openDialog("event", { ev, confirm: false, busy: false, msg: "" });
  }

  _whenText(ev) {
    const s = new Date(ev.s), e = new Date(ev.e);
    if (ev.a) {
      const last = addDays(e, -1);
      if (+sod(last) <= +sod(s)) return [dayLong(s), "Ganztägig"];
      return [`${dayShort(s)} – ${dayShort(last)}`, `Ganztägig · ${Math.round((ev.e - ev.s) / DAY)} Tage`];
    }
    if (+sod(s) === +sod(e) || ev.e === ev.s) return [dayLong(s), ev.e > ev.s ? `${hm(s)} – ${hm(e)} Uhr` : `${hm(s)} Uhr`];
    return [`${dayShort(s)}, ${hm(s)} Uhr –`, `${dayShort(e)}, ${hm(e)} Uhr`];
  }

  _eventHtml() {
    const { ev, confirm, busy, msg } = this._dlgState;
    const c = this._cal(ev.c);
    const [w1, w2] = this._whenText(ev);
    const canDelete = (c.features & 2) && ev.u;
    const desc = esc(ev.d).replace(/\n/g, "<br>");
    return `
      <div class="dh" style="--c:${esc(c.color)}"><div class="badge col"><ha-icon icon="${esc(this._evIcon(ev, c))}"></ha-icon></div><h2>${esc(ev.t)}</h2>
        <button class="ib" data-act="close" title="Schließen"><ha-icon icon="mdi:close"></ha-icon></button></div>
      <div class="body">
        <div class="info"><ha-icon icon="mdi:clock-outline"></ha-icon><div><b>${esc(w1)}</b><span>${esc(w2)}</span></div></div>
        ${ev.rr || ev.r ? `<div class="info"><ha-icon icon="mdi:repeat"></ha-icon><div><span>Serientermin</span></div></div>` : ""}
        ${ev.l ? `<div class="info"><ha-icon icon="mdi:map-marker-outline"></ha-icon><div><span>${esc(ev.l)}</span></div></div>` : ""}
        <div class="info" style="--c:${esc(c.color)}"><ha-icon icon="mdi:calendar"></ha-icon><div><span><i class="dot"></i>${esc(c.name)}</span></div></div>
        ${ev.d ? `<div class="info"><ha-icon icon="mdi:text"></ha-icon><div class="descr">${desc}</div></div>` : ""}
        ${confirm ? `<div class="confirm"><b>Termin wirklich löschen?</b>${ev.r ? "<span>Es wird nur dieser eine Termin der Serie gelöscht.</span>" : ""}
          <div class="btnrow"><button class="btn sec" data-act="nodelete" ${busy ? "disabled" : ""}>Abbrechen</button>
          <button class="btn danger" data-act="dodelete" ${busy ? "disabled" : ""}>${busy ? "Lösche …" : "Löschen"}</button></div></div>` : ""}
      </div>
      <div class="df"><span class="msg err">${esc(msg)}</span>
        ${canDelete && !confirm ? `<button class="btn sec dangertext" data-act="delete"><ha-icon icon="mdi:delete-outline"></ha-icon>Löschen</button>` : ""}
        <button class="btn prim" data-act="close">Schließen</button></div>`;
  }

  async _eventAct(act) {
    const st = this._dlgState;
    if (act === "delete") { st.confirm = true; return this._renderDialog(); }
    if (act === "nodelete") { st.confirm = false; return this._renderDialog(); }
    if (act === "dodelete") {
      st.busy = true; this._renderDialog();
      try {
        const msg = { type: "calendar/event/delete", entity_id: st.ev.c, uid: st.ev.u };
        if (st.ev.r) msg.recurrence_id = st.ev.r;
        await this._hass.callWS(msg);
        CACHE.remove(st.ev.c, st.ev);
        CACHE.save();
        this._closeDialog();
        this._render();
        this._ensure(true);
      } catch (err) {
        st.busy = false; st.confirm = false;
        st.msg = `Löschen fehlgeschlagen: ${err?.message || err?.error || err}`;
        this._renderDialog();
      }
    }
  }

  /* ---------- Termin erstellen ---------- */
  _openCreate() {
    if (!this._hass) return;
    const writable = this._activeIds().filter((id) => this._cal(id).features & 1);
    if (!writable.length) return;
    const s = this._s();
    const today = sod(new Date());
    let day = sod(new Date(this._curView() === "month" ? this._sel : Math.max(this._anchor.getTime(), today.getTime())));
    const start = new Date(day);
    const now = new Date();
    if (+day === +today) start.setHours(Math.min(23, now.getHours() + 1), 0, 0, 0);
    else start.setHours(9, 0, 0, 0);
    const end = new Date(start.getTime() + 3600000);
    this._openDialog("create", {
      f: {
        title: "", cal: writable.includes(s.default_calendar) ? s.default_calendar : writable[0], allday: s.allday_default,
        sd: ymd(start), st: hm(start), ed: ymd(end), et: hm(end), loc: "", desc: "",
      },
      writable, busy: false, msg: "",
    });
  }

  _createHtml() {
    const { f, writable, busy, msg } = this._dlgState;
    const c = this._cal(f.cal);
    return `
      <div class="dh" style="--c:${esc(c.color)}"><div class="badge col"><ha-icon icon="mdi:calendar-plus"></ha-icon></div><h2>Neuer Termin</h2>
        <button class="ib" data-act="close" title="Schließen"><ha-icon icon="mdi:close"></ha-icon></button></div>
      <div class="body">
        <label class="f">Titel<input data-f="title" value="${esc(f.title)}" placeholder="Was steht an?" autocomplete="off"></label>
        <label class="f">Kalender<select data-f="cal">${writable.map((id) => `<option value="${esc(id)}" ${id === f.cal ? "selected" : ""}>${esc(this._cal(id).name)}</option>`).join("")}</select></label>
        <label class="check"><input type="checkbox" data-f="allday" ${f.allday ? "checked" : ""}> Ganztägig</label>
        <div class="grid2">
          <label class="f">${f.allday ? "Von" : "Beginn"}<input type="date" data-f="sd" value="${esc(f.sd)}"></label>
          ${f.allday ? "" : `<label class="f">Uhrzeit<input type="time" data-f="st" value="${esc(f.st)}"></label>`}
          <label class="f">${f.allday ? "Bis" : "Ende"}<input type="date" data-f="ed" value="${esc(f.ed)}"></label>
          ${f.allday ? "" : `<label class="f">Uhrzeit<input type="time" data-f="et" value="${esc(f.et)}"></label>`}
        </div>
        <label class="f">Ort (optional)<input data-f="loc" value="${esc(f.loc)}" autocomplete="off"></label>
        <label class="f">Beschreibung (optional)<textarea data-f="desc" rows="3">${esc(f.desc)}</textarea></label>
      </div>
      <div class="df"><span class="msg err">${esc(msg)}</span>
        <button class="btn sec" data-act="close">Abbrechen</button>
        <button class="btn prim" data-act="create" ${busy ? "disabled" : ""}>${busy ? "Speichere …" : "Speichern"}</button></div>`;
  }

  _createInput(el, type) {
    const st = this._dlgState, f = st.f;
    const k = el.dataset.f;
    if (!k) return;
    const old = { ...f };
    f[k] = el.type === "checkbox" ? el.checked : el.value;
    if (k === "allday" || k === "cal") return this._renderDialog();
    if (type !== "change") return;
    if (k === "sd" || k === "st") {
      // Dauer beibehalten, wenn der Beginn verschoben wird
      const os = new Date(`${old.sd}T${old.st || "00:00"}`), oe = new Date(`${old.ed}T${old.et || "00:00"}`);
      const ns = new Date(`${f.sd}T${f.st || "00:00"}`);
      const dur = oe - os > 0 ? oe - os : 3600000;
      if (!isNaN(ns)) {
        const ne = new Date(ns.getTime() + (f.allday ? Math.max(0, sod(oe) - sod(os)) : dur));
        f.ed = ymd(ne);
        if (!f.allday) f.et = hm(ne);
        this._renderDialog();
      }
    }
  }

  async _createAct(act) {
    if (act !== "create") return;
    const st = this._dlgState, f = st.f;
    if (!f.title.trim()) { st.msg = "Bitte einen Titel eingeben."; return this._renderDialog(); }
    const data = { entity_id: f.cal, summary: f.title.trim() };
    if (f.loc.trim()) data.location = f.loc.trim();
    if (f.desc.trim()) data.description = f.desc.trim();
    if (f.allday) {
      const s = parseYmd(f.sd), e = parseYmd(f.ed || f.sd);
      if (isNaN(s) || isNaN(e) || e < s) { st.msg = "Das Ende liegt vor dem Beginn."; return this._renderDialog(); }
      data.start_date = ymd(s);
      data.end_date = ymd(addDays(e, 1)); // Ende ist exklusiv
    } else {
      const s = new Date(`${f.sd}T${f.st}`), e = new Date(`${f.ed}T${f.et}`);
      if (isNaN(s) || isNaN(e)) { st.msg = "Bitte Datum und Uhrzeit prüfen."; return this._renderDialog(); }
      if (e <= s) { st.msg = "Das Ende muss nach dem Beginn liegen."; return this._renderDialog(); }
      data.start_date_time = `${ymd(s)} ${hm(s)}:00`;
      data.end_date_time = `${ymd(e)} ${hm(e)}:00`;
    }
    st.busy = true; st.msg = ""; this._renderDialog();
    try {
      await this._hass.callService("calendar", "create_event", data);
      // sofort anzeigen, auch bevor der Server die Liste neu liefert
      const ev = f.allday
        ? normEvent(f.cal, { summary: data.summary, location: data.location, description: data.description, start: { date: data.start_date }, end: { date: data.end_date } })
        : normEvent(f.cal, { summary: data.summary, location: data.location, description: data.description, start: { dateTime: new Date(`${f.sd}T${f.st}`).toISOString() }, end: { dateTime: new Date(`${f.ed}T${f.et}`).toISOString() } });
      CACHE.cal(f.cal).ev.push(ev);
      CACHE.save();
      this._closeDialog();
      this._render();
      setTimeout(() => this._ensure(true), 800);
    } catch (err) {
      st.busy = false;
      st.msg = `Speichern fehlgeschlagen: ${err?.message || err?.error || err}`;
      this._renderDialog();
    }
  }
}

/* =========================== Dialog-Element =========================== */
class HaKalenderDialog extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    for (const t of ["click", "input", "change"]) this.shadowRoot.addEventListener(t, (e) => this.handler?.(t, e));
    this._key = (e) => { if (e.key === "Escape") this.remove(); };
  }
  connectedCallback() { document.addEventListener("keydown", this._key); }
  disconnectedCallback() { document.removeEventListener("keydown", this._key); this.onclose?.(); }
  render(html, dark) {
    const body = this.shadowRoot.querySelector(".body");
    const scroll = body ? body.scrollTop : 0;
    const active = this.shadowRoot.activeElement;
    const focusKey = active?.dataset ? `${active.dataset.f || active.dataset.k || ""}|${active.dataset.id || ""}` : "";
    this.shadowRoot.innerHTML = `<style>${DIALOG_CSS}</style>
      <div class="backdrop" data-act="close"></div>
      <div class="dlg${dark ? " dark" : ""}" role="dialog">${html}</div>`;
    const nb = this.shadowRoot.querySelector(".body");
    if (nb) nb.scrollTop = scroll;
    if (focusKey && focusKey !== "|") {
      const [f, id] = focusKey.split("|");
      const el = [...this.shadowRoot.querySelectorAll("[data-f],[data-k]")].find((x) => (x.dataset.f || x.dataset.k) === f && (x.dataset.id || "") === id);
      if (el && el.type !== "checkbox" && el.type !== "color") el.focus();
    }
  }
}

/* =========================== Styles =========================== */
const CARD_CSS = `
:host { display:block; container-type:inline-size; --hk-accent:#1a3a6b; --hk-tile: rgba(127,127,127,.045); --hk-soft: rgba(127,127,127,.08); --hk-line: var(--divider-color, rgba(127,127,127,.2)); }
ha-card { padding:18px 18px 10px; overflow:hidden; display:flex; flex-direction:column; gap:12px; height:100%; box-sizing:border-box; }
ha-card.dark { --hk-accent:#9fc3ff; --hk-tile: rgba(255,255,255,.045); --hk-soft: rgba(255,255,255,.08); }
ha-icon { display:inline-flex; }
button { font:inherit; color:inherit; }

.hd { display:flex; align-items:center; gap:6px; }
.htext { flex:1; min-width:0; padding-left:2px; }
.title { font-size:24px; font-weight:400; line-height:1.15; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.sub { font-size:13px; color: var(--secondary-text-color); margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ib { width:40px; height:40px; border-radius:50%; border:none; cursor:pointer; display:grid; place-items:center; flex:none;
  background: var(--hk-soft); color: var(--primary-text-color); transition: transform .15s, background .2s; -webkit-tap-highlight-color: transparent; }
.ib:active { transform: scale(.92); }
.ib ha-icon { --mdc-icon-size:22px; }
.ib.add { background: var(--hk-accent); color: var(--card-background-color, #fff); margin-left:4px; }
.ib.add ha-icon { --mdc-icon-size:24px; }
.htext { cursor:pointer; -webkit-tap-highlight-color: transparent; }
.back { border:none; cursor:pointer; height:36px; width:36px; border-radius:50%; display:grid; place-items:center; background:none; color: var(--hk-accent); }
.back ha-icon { --mdc-icon-size:20px; }
.ib.gear { margin-left:2px; color: var(--secondary-text-color); }
.ib.gear ha-icon { transition: transform .35s ease; }
.ib.gear:hover ha-icon { transform: rotate(60deg); }
.ib.xs { width:26px; height:26px; background:none; color: var(--secondary-text-color); }
.ib.xs ha-icon { --mdc-icon-size:16px; }
.ib.spin ha-icon { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.bar { display:flex; align-items:center; gap:8px; }
.sp { flex:1; }
.pill { border:none; cursor:pointer; height:36px; padding:0 16px; border-radius:18px; display:inline-flex; align-items:center; gap:4px;
  background: var(--hk-soft); color: var(--primary-text-color); font-size:14px; font-weight:500; -webkit-tap-highlight-color: transparent; }
.pill ha-icon { --mdc-icon-size:18px; margin-left:-4px; }
.pill.acc { color: var(--hk-accent); }
.pill:active { transform: scale(.96); }
.seg { display:flex; background: var(--hk-soft); border-radius:18px; padding:3px; gap:2px; }
.seg button { border:none; cursor:pointer; width:46px; height:30px; border-radius:15px; display:grid; place-items:center; background:transparent;
  color: var(--secondary-text-color); transition: background .2s, color .2s; -webkit-tap-highlight-color: transparent; }
.seg button ha-icon { --mdc-icon-size:20px; }
.seg button.on { background: var(--hk-accent); color: var(--card-background-color, #fff); }

.body { flex:1; overflow-y:auto; overflow-x:hidden; margin:0 -4px; padding:0 4px 4px; border-top:1px solid var(--hk-line); padding-top:4px; }
.ft { display:flex; align-items:center; justify-content:flex-end; gap:4px; font-size:11px; color: var(--secondary-text-color); min-height:26px; }
.ft .warn { color: var(--warning-color, #f57c00); display:inline-flex; align-items:center; gap:4px; }
.ft .warn ha-icon { --mdc-icon-size:14px; }

/* ---- Liste ---- */
.day { padding:10px 0 6px; }
.day + .day { border-top:1px solid var(--hk-line); }
.dh { display:flex; align-items:baseline; gap:8px; padding:0 4px 6px; color: var(--primary-text-color); }
.dh .wd { font-size:16px; font-weight:500; }
.dh .dt { margin-left:auto; font-size:15px; color: var(--secondary-text-color); }
.dh .tag { font-size:11px; font-weight:600; letter-spacing:.3px; text-transform:uppercase; padding:2px 8px; border-radius:10px;
  background: var(--hk-soft); color: var(--hk-accent); align-self:center; }
.day.today .tag { background: var(--hk-accent); color: var(--card-background-color, #fff); }
.day.today .wd, .day.today .dt { color: var(--hk-accent); font-weight:600; }
.day.pastday { opacity:.6; }
.evs { display:flex; flex-direction:column; gap:6px; }
.free { font-size:13px; color: var(--secondary-text-color); padding:2px 4px 4px; opacity:.75; }
.ev { all:unset; box-sizing:border-box; display:flex; align-items:center; gap:12px; padding:8px 12px 8px 10px; border-radius:16px; cursor:pointer;
  background: var(--hk-tile); position:relative; transition: transform .15s; -webkit-tap-highlight-color: transparent; }
.ev:active { transform: scale(.985); }
.ev.allday { background: rgba(127,127,127,.07); background: color-mix(in srgb, var(--c) 10%, transparent); }
.ev.now { box-shadow: inset 3px 0 0 var(--c); }
.ev.past { opacity:.5; }
.tm { width:74px; flex:none; display:flex; flex-direction:column; font-size:14px; line-height:1.25; color: var(--primary-text-color); }
.tm b { font-weight:500; }
.tm span { font-size:12px; color: var(--secondary-text-color); }
.tm.ad { font-size:13px; color: var(--secondary-text-color); }
.ico { width:38px; height:38px; border-radius:13px; flex:none; display:grid; place-items:center; color:#fff;
  background: var(--c); background: linear-gradient(135deg, color-mix(in srgb, var(--c) 80%, #fff), color-mix(in srgb, var(--c) 88%, #000));
  box-shadow: 0 3px 8px -2px color-mix(in srgb, var(--c) 55%, transparent), inset 0 1px 0 rgba(255,255,255,.25); }
.ico ha-icon { --mdc-icon-size:21px; filter: drop-shadow(0 1px 1px rgba(0,0,0,.18)); }
.ev.past .ico { box-shadow:none; filter: saturate(.5); }
.txt { min-width:0; flex:1; }
.tt { font-size:15px; font-weight:500; color: var(--primary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; display:flex; align-items:center; gap:6px; }
.es { font-size:12px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.es:empty { display:none; }
.live { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:.4px; padding:1px 6px; border-radius:8px; background: var(--c); color:#fff; flex:none; }

/* ---- Woche ---- */
.week { display:grid; grid-template-columns: repeat(7, minmax(0,1fr)); gap:6px; padding-top:8px; }
.col { background: var(--hk-tile); border-radius:16px; padding:8px 5px; min-height:160px; display:flex; flex-direction:column; gap:6px; min-width:0; }
.col.today { box-shadow: inset 0 0 0 2px var(--hk-accent); }
.col.pastday { opacity:.6; }
.ch { display:flex; flex-direction:column; align-items:center; line-height:1.1; padding-bottom:4px; }
.ch span { font-size:12px; color: var(--secondary-text-color); text-transform:uppercase; }
.ch b { font-size:20px; font-weight:500; color: var(--primary-text-color); }
.col.today .ch b, .col.today .ch span { color: var(--hk-accent); }
.col.we .ch span { opacity:.8; }
.cevs { display:flex; flex-direction:column; gap:4px; }
.none { text-align:center; color: var(--secondary-text-color); opacity:.5; font-size:13px; }
.chip { all:unset; box-sizing:border-box; cursor:pointer; display:flex; flex-direction:column; gap:1px; padding:5px 6px; border-radius:10px; min-width:0;
  background: rgba(127,127,127,.1); background: color-mix(in srgb, var(--c) 14%, transparent); border-left:3px solid var(--c); }
.chip.allday { background: var(--c); color:#fff; border-left:none; flex-direction:row; align-items:center; gap:3px; }
.chip.allday ha-icon { --mdc-icon-size:13px; flex:none; }
.chip.past { opacity:.5; }
.ct { font-size:11px; color: var(--secondary-text-color); display:flex; align-items:center; gap:3px; }
.ct ha-icon { --mdc-icon-size:13px; color: var(--c); }
.cn { font-size:12px; font-weight:500; line-height:1.25; overflow:hidden; text-overflow:ellipsis; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; word-break:break-word; }
.chip:not(.allday) .cn { color: var(--primary-text-color); }
@container (max-width: 520px) {
  .week { grid-template-columns: 1fr; }
  .col { min-height:0; flex-direction:row; align-items:flex-start; }
  .ch { width:40px; flex:none; }
  .cevs { flex:1; }
}

/* ---- Monat ---- */
.mgrid { display:grid; grid-template-columns: repeat(7, minmax(0,1fr)); gap:4px; padding-top:8px; }
.wdh { text-align:center; font-size:12px; color: var(--secondary-text-color); text-transform:uppercase; padding:2px 0 4px; }
.cell { all:unset; box-sizing:border-box; cursor:pointer; border-radius:12px; min-height:74px; padding:4px; display:flex; flex-direction:column; gap:3px; min-width:0;
  background: var(--hk-tile); -webkit-tap-highlight-color: transparent; }
.cell .n { font-size:13px; font-weight:500; width:24px; height:24px; border-radius:50%; display:grid; place-items:center; color: var(--primary-text-color); }
.cell.out { opacity:.4; }
.cell.today .n { background: var(--hk-accent); color: var(--card-background-color, #fff); }
.cell.sel { box-shadow: inset 0 0 0 2px var(--hk-accent); }
.mcs { display:flex; flex-direction:column; gap:2px; min-width:0; }
.mc { display:block; font-size:11px; line-height:1.35; padding:0 4px; border-radius:5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  background: rgba(127,127,127,.1); background: color-mix(in srgb, var(--c) 16%, transparent); color: var(--primary-text-color); border-left:2px solid var(--c); }
.mc.allday { background: var(--c); color:#fff; border-left:none; }
.more { font-size:10px; color: var(--secondary-text-color); padding-left:4px; }
.msel { margin-top:8px; border-top:1px solid var(--hk-line); }
@container (max-width: 560px) {
  .cell { min-height:48px; align-items:center; }
  .mcs { flex-direction:row; flex-wrap:wrap; justify-content:center; gap:3px; }
  .mc { width:7px; height:7px; padding:0; border:none; border-radius:50%; background: var(--c); }
  .mc span { display:none; }
  .more { display:none; }
}

/* ---- Leer / Laden ---- */
.empty { display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center; color: var(--secondary-text-color); padding:28px 12px; font-size:14px; }
.empty ha-icon { --mdc-icon-size:36px; opacity:.6; }
.skel { padding-top:10px; display:flex; flex-direction:column; gap:8px; }
.skel div { border-radius:12px; background: var(--hk-soft); animation: pulse 1.4s ease-in-out infinite; }
.sk-h { height:16px; width:40%; }
.sk-r { height:46px; }
.sk-r.short { width:70%; margin-bottom:8px; }
@keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:.45; } }
@container (max-width: 380px) { .title { font-size:20px; } .tm { width:58px; } .seg button { width:38px; } .pill { padding:0 12px; } }
`;

const DIALOG_CSS = `
:host { position:fixed; inset:0; z-index:1000; display:flex; align-items:center; justify-content:center;
  font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, sans-serif); }
* { box-sizing:border-box; }
ha-icon { display:inline-flex; }
.backdrop { position:absolute; inset:0; background: rgba(0,0,0,.5); backdrop-filter: blur(3px); animation: fade .2s; }
@keyframes fade { from{opacity:0} to{opacity:1} }
@keyframes up { from{opacity:0; transform: translateY(16px) scale(.98)} to{opacity:1; transform:none} }
.dlg { --hk-accent:#1a3a6b; --hk-soft: rgba(127,127,127,.08); --hk-tile: rgba(127,127,127,.045);
  position:relative; width:min(560px, 100vw); max-height:min(92vh, 900px); display:flex; flex-direction:column;
  background: var(--card-background-color, #fff); color: var(--primary-text-color, #111); border-radius:24px; overflow:hidden;
  box-shadow: 0 24px 60px rgba(0,0,0,.4); animation: up .22s ease; }
.dlg.dark { --hk-accent:#9fc3ff; --hk-soft: rgba(255,255,255,.08); --hk-tile: rgba(255,255,255,.05); }
@media (max-width: 600px) { .dlg { border-radius:0; max-height:100vh; height:100vh; } }
.dh { display:flex; align-items:center; gap:12px; padding:16px 18px; border-bottom:1px solid var(--divider-color, rgba(127,127,127,.2)); }
.dh h2 { margin:0; font-size:19px; font-weight:500; flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; }
.badge { width:40px; height:40px; border-radius:50%; display:grid; place-items:center; flex:none; background: var(--hk-soft); color: var(--hk-accent); }
.badge.col { border-radius:14px; color:#fff; background: var(--c);
  background: linear-gradient(135deg, color-mix(in srgb, var(--c) 80%, #fff), color-mix(in srgb, var(--c) 88%, #000));
  box-shadow: 0 4px 10px -3px color-mix(in srgb, var(--c) 60%, transparent); }
.ib { width:38px; height:38px; border-radius:50%; border:none; cursor:pointer; display:grid; place-items:center; flex:none; background: var(--hk-soft); color: var(--secondary-text-color); }
.ib.sm { width:34px; height:34px; }
.ib ha-icon { --mdc-icon-size:20px; }
.body { overflow:auto; padding:14px 16px 18px; display:flex; flex-direction:column; gap:12px; }
.box { background: var(--hk-tile); border-radius:18px; padding:12px; display:flex; flex-direction:column; gap:8px; }
.sh { display:flex; align-items:center; gap:8px; padding:2px 2px 4px; flex-wrap:wrap; }
.sh ha-icon { color: var(--hk-accent); --mdc-icon-size:20px; }
.sh b { font-size:15px; font-weight:600; }
.sh span { font-size:12px; color: var(--secondary-text-color); }
.desc { font-size:13px; color: var(--secondary-text-color); margin:0; line-height:1.45; }

.cal { background: var(--card-background-color, #fff); border:1px solid var(--divider-color, rgba(127,127,127,.2)); border-radius:14px; }
.cal.off .cico, .cal.off .cname { opacity:.45; }
.crow { display:flex; align-items:center; gap:10px; padding:8px 8px 8px 10px; }
.cico { width:38px; height:38px; border-radius:13px; border:none; cursor:pointer; display:grid; place-items:center; flex:none; color:#fff;
  background: var(--c); background: linear-gradient(135deg, color-mix(in srgb, var(--c) 80%, #fff), color-mix(in srgb, var(--c) 88%, #000));
  box-shadow: 0 3px 8px -2px color-mix(in srgb, var(--c) 55%, transparent); }
.cname { flex:1; min-width:0; cursor:pointer; }
.cname b { display:block; font-size:14px; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.cname span { display:block; font-size:11px; color: var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.cedit { padding:4px 12px 12px; display:flex; flex-direction:column; gap:8px; border-top:1px solid var(--divider-color, rgba(127,127,127,.15)); }
.lbl { font-size:12px; font-weight:600; color: var(--secondary-text-color); margin-top:4px; }
.sws { display:flex; flex-wrap:wrap; gap:8px; }
.sw { width:32px; height:32px; border-radius:50%; border:none; cursor:pointer; background: var(--s); position:relative; padding:0; display:grid; place-items:center; }
.sw.on { box-shadow: 0 0 0 3px var(--card-background-color, #fff), 0 0 0 5px var(--s); }
.sw.custom { background: conic-gradient(#e53935, #fbc02d, #43a047, #26c6da, #4a9eed, #7e57c2, #e53935); color:#fff; overflow:hidden; }
.sw.custom input { position:absolute; inset:0; opacity:0; cursor:pointer; width:100%; height:100%; }
.sw.custom ha-icon { --mdc-icon-size:16px; pointer-events:none; filter: drop-shadow(0 0 2px rgba(0,0,0,.6)); }
.icons { display:grid; grid-template-columns: repeat(auto-fill, minmax(40px, 1fr)); gap:6px; }
.ig { font-size:11px; font-weight:600; color: var(--secondary-text-color); text-transform:uppercase; letter-spacing:.4px; margin-top:4px; }
label.check.wide { grid-column: 1 / -1; }
.icb { height:40px; border-radius:12px; border:none; cursor:pointer; display:grid; place-items:center; background: var(--hk-soft); color: var(--secondary-text-color); }
.icb.on { background: var(--c); color:#fff; box-shadow: 0 3px 8px -2px var(--c); }

.tg { position:relative; width:42px; height:24px; flex:none; cursor:pointer; }
.tg input { opacity:0; width:0; height:0; position:absolute; }
.tg span { position:absolute; inset:0; border-radius:12px; background: rgba(127,127,127,.35); transition: background .2s; }
.tg span::after { content:""; position:absolute; left:3px; top:3px; width:18px; height:18px; border-radius:50%; background:#fff; transition: transform .2s; box-shadow: 0 1px 3px rgba(0,0,0,.3); }
.tg input:checked + span { background: var(--c); }
.tg input:checked + span::after { transform: translateX(18px); }

.grid2 { display:grid; grid-template-columns: 1fr 1fr; gap:10px; align-items:end; }
@media (max-width: 480px) { .grid2 { grid-template-columns: 1fr; } }
label.f { display:flex; flex-direction:column; gap:4px; font-size:12px; color: var(--secondary-text-color); font-weight:600; }
input, select, textarea { font: inherit; font-size:15px; padding:10px 12px; border-radius:12px; border:1px solid var(--divider-color, rgba(127,127,127,.35));
  background: var(--card-background-color, #fff); color: var(--primary-text-color); min-width:0; width:100%; color-scheme: light dark; }
textarea { resize:vertical; font-weight:400; }
input:focus, select:focus, textarea:focus { outline:2px solid var(--hk-accent); outline-offset:-1px; }
label.check { display:flex; align-items:center; gap:10px; font-size:14px; cursor:pointer; padding:6px 0; }
label.check input { width:20px; height:20px; padding:0; accent-color: var(--hk-accent); flex:none; }
.suffix { position:relative; display:block; }
.suffix i { position:absolute; right:12px; top:50%; transform: translateY(-50%); font-size:13px; font-style:normal; color: var(--secondary-text-color); pointer-events:none; }
.suffix input { padding-right:52px; }

.info { display:flex; gap:14px; align-items:flex-start; padding:2px 2px; }
.info > ha-icon { color: var(--secondary-text-color); --mdc-icon-size:22px; flex:none; margin-top:1px; }
.info b { display:block; font-size:15px; font-weight:500; }
.info span { display:flex; align-items:center; gap:8px; font-size:14px; color: var(--secondary-text-color); }
.info .dot { width:10px; height:10px; border-radius:50%; background: var(--c); display:inline-block; }
.descr { font-size:14px; line-height:1.5; white-space:normal; word-break:break-word; }
.confirm { background: rgba(229,57,53,.08); border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:6px; }
.confirm span { font-size:13px; color: var(--secondary-text-color); }

.df { display:flex; align-items:center; gap:8px; padding:12px 16px; border-top:1px solid var(--divider-color, rgba(127,127,127,.2)); }
.df .msg { flex:1; font-size:13px; color: var(--secondary-text-color); }
.df .msg.err { color: var(--error-color, #e53935); }
.df .ver { font-size:11px; color: var(--secondary-text-color); opacity:.7; }
.btnrow { display:flex; gap:8px; justify-content:flex-end; margin-top:4px; }
.btn { border:none; cursor:pointer; height:40px; padding:0 18px; border-radius:20px; font: inherit; font-size:14px; font-weight:500;
  display:inline-flex; align-items:center; gap:6px; justify-content:center; }
.btn ha-icon { --mdc-icon-size:18px; }
.btn.prim { background: var(--hk-accent); color: var(--card-background-color, #fff); }
.btn.sec { background: var(--hk-soft); color: var(--primary-text-color); }
.btn.danger { background: #e53935; color:#fff; }
.btn.dangertext { color: #e53935; }
.btn:disabled { opacity:.6; cursor:default; }
.box > .btn { align-self:flex-start; }
`;

/* ====================== Grafischer Editor ====================== */
const EDITOR_SCHEMA = [
  { name: "title", selector: { text: {} } },
  {
    name: "", type: "grid", schema: [
      { name: "view", selector: { select: { mode: "dropdown", options: [{ value: "list", label: "7-Tage-Liste" }, { value: "week", label: "Woche (Spalten)" }, { value: "month", label: "Monat" }] } } },
      { name: "days", selector: { number: { min: 1, max: 14, step: 1, mode: "box" } } },
      { name: "max_height", selector: { number: { min: 200, max: 2000, step: 10, mode: "box", unit_of_measurement: "px" } } },
      { name: "refresh_minutes", selector: { number: { min: 1, max: 120, step: 1, mode: "box", unit_of_measurement: "Min." } } },
    ],
  },
  { name: "show_empty_days", selector: { boolean: {} } },
];
const EDITOR_LABELS = {
  title: "Überschrift (optional)", view: "Standard-Ansicht", days: "Tage in der Liste", max_height: "Maximale Höhe (optional)",
  refresh_minutes: "Aktualisieren alle", show_empty_days: "Tage ohne Termine anzeigen",
};

class HaKalenderCardEditor extends HTMLElement {
  setConfig(config) { this._config = { ...config }; this._render(); }
  set hass(hass) { this._hass = hass; const f = this.shadowRoot?.querySelector("ha-form"); if (f) f.hass = hass; }
  async _render() {
    if (!customElements.get("ha-form")) {
      try {
        const helpers = await window.loadCardHelpers?.();
        const card = await helpers?.createCardElement({ type: "entities", entities: [] });
        await card?.constructor?.getConfigElement?.();
      } catch (_) { /* ignorieren */ }
    }
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML = `<style>.hint{font-size:13px;color:var(--secondary-text-color);margin:0 0 12px;line-height:1.45;padding:10px 12px;border-radius:12px;background:rgba(127,127,127,.08)}</style>
        <p class="hint">Kalender, Farben und Symbole stellst du direkt in der Karte über das Zahnrad oben rechts ein. Hier nur die Grundeinstellungen.</p>
        <ha-form></ha-form>`;
      const f = this.shadowRoot.querySelector("ha-form");
      f.schema = EDITOR_SCHEMA;
      f.computeLabel = (s) => EDITOR_LABELS[s.name] ?? s.name;
      f.addEventListener("value-changed", (ev) => {
        const v = ev.detail.value || {};
        const cfg = { ...this._config };
        for (const k of Object.keys(EDITOR_LABELS)) {
          if (v[k] === undefined || v[k] === "" || v[k] === null) delete cfg[k];
          else cfg[k] = v[k];
        }
        this._config = cfg;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: cfg }, bubbles: true, composed: true }));
      });
    }
    const f = this.shadowRoot.querySelector("ha-form");
    f.hass = this._hass;
    f.data = { view: "list", days: 7, show_empty_days: false, refresh_minutes: 5, ...this._config };
  }
}

if (!customElements.get("ha-kalender-card")) customElements.define("ha-kalender-card", HaKalenderCard);
if (!customElements.get("ha-kalender-card-editor")) customElements.define("ha-kalender-card-editor", HaKalenderCardEditor);
if (!customElements.get("ha-kalender-dialog")) customElements.define("ha-kalender-dialog", HaKalenderDialog);

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "ha-kalender-card")) {
  window.customCards.push({
    type: "ha-kalender-card",
    name: "HA-Kalender",
    description: "Übersichtskalender: 7 Tage, Woche und Monat – mit Zwischenspeicher für schnelles Laden auf dem Tablet.",
    preview: false,
    documentationURL: "https://github.com/domiundergroun/HA-Kalender",
  });
}
console.info(`%c HA-KALENDER %c v${HK_VERSION} `, "color:#fff;background:#1a3a6b;font-weight:700;border-radius:4px 0 0 4px;padding:2px 4px", "color:#1a3a6b;background:#e8eef7;border-radius:0 4px 4px 0;padding:2px 4px");
