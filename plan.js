'use strict';
// Trainingsplan „VO₂max“ (Trainingsbewertung vom 27.09.2026) – Inhalte und Wochenlogik.
// Wochen laufen Mo–So. Phase 2 beginnt frühestens in der Woche nach der ärztlichen Freigabe;
// bis dahin wiederholt sich Phase 1 (drei Wochen wie Woche 3, dann eine Entlastungswoche).

// ---------- Datumshilfen (lokale Zeit, Format JJJJ-MM-TT) ----------
const pad2 = n => String(n).padStart(2, '0');
const isoDate = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseDate(s); d.setDate(d.getDate() + n); return isoDate(d); };
const weekday = s => (parseDate(s).getDay() + 6) % 7; // 0 = Montag
const mondayOf = s => addDays(s, -weekday(s));
const daysBetween = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 86400000);
const todayISO = () => isoDate(new Date());

// ---------- Übungen ----------
// Haltung bei allen Oberkörperübungen und Hüftmaschine (seit 1.11, Empfehlung der Diagnostik vom 15.12.2026)
const HALTUNG = ' Haltung: Schultern nach hinten-unten, Kopf nach hinten (Kinn leicht zurück).';
const EINARMIG = ' Geht auch einarmig.';
const NEU_AB = '2026-12-16'; // neue Bausteine aus 1.11 erst ab diesem Tag, ältere Einheiten bleiben unverändert
// reps: Ziel-Wiederholungen je Satz (bei Spannen die Obergrenze), kg: Startgewicht,
// step: Steigerung in kg (0 = keine), bw: Körpergewicht (kg = Zusatzgewicht)
const EX = {
  latzug_a:      { name: 'Latzug', reps: [12, 10, 8], kg: 55, step: 2.5, hint: 'Zur oberen Brust ziehen, Schulterblätter nach hinten-unten.' + HALTUNG + EINARMIG },
  beinpresse:    { name: 'Beinpresse', reps: [12, 10, 8], kg: 80, step: 5, hint: 'Tempo: hochdrücken zügig, ablassen langsam (3 s) – trainiert auch die Schnellkraft, mit der man ein Stolpern abfängt. Füße schulterbreit, eher hoch auf der Platte (knieschonend). Knie oben nicht ganz durchstrecken, Tiefe schmerzfrei.' },
  rudermaschine: { name: 'Rudermaschine', reps: [12, 10, 8], kg: 55, step: 2.5, hint: 'Aufrecht sitzen, Ellbogen eng am Körper.' + HALTUNG + EINARMIG },
  brustpresse_a: { name: 'Brustpresse', reps: [12, 10, 8], kg: 37.5, step: 2.5, hint: 'Kontrolliert zurück, Schultern unten.' + HALTUNG + EINARMIG },
  beinbeuger_a:  { name: 'Beinbeuger', reps: [10, 10, 10], kg: 50, step: 5, hint: 'Langsam ablassen (3 s).' },
  hyperext:      { name: 'Hyperextensions', reps: [20, 20, 20], range: '15–20', kg: 0, step: 0, bw: true, hint: 'Nur bis zur Körperlinie hochkommen, nicht überstrecken.' },
  hipthrust:     { name: 'Hip Thrust', extra: true, reps: [12, 12, 12], range: '10–12', kg: 60, step: 5, hint: 'Oben 1 s halten, Gesäß anspannen, kein Hohlkreuz.' },
  waden:         { name: 'Waden heben', extra: true, reps: [15, 15], kg: 0, step: 0, bw: true, hint: 'Langsam, 3 s ablassen – stärkt Fuß und Achillessehne. Nur schmerzfrei.' },

  latzug_b:      { name: 'Latzug', reps: [12, 10, 8], kg: 50, step: 2.5, hint: 'Etwas leichter als am Dienstag, dafür sauber bis zur Brust.' + HALTUNG + EINARMIG },
  goblet:        { name: 'Goblet Squats', reps: [12, 10, 8], kg: 12, step: 2, hint: 'Tempo: hoch zügig, runter langsam (3 s) – trainiert auch die Schnellkraft, mit der man ein Stolpern abfängt. Mit Kurzhantel, Ziel 16 kg × 12. Auf eine Bank setzen, falls das Knie meckert.' },
  rudern_l:      { name: 'Einarmiges Rudern links', reps: [12, 10, 8], kg: 20, step: 2, pair: 'rudern_r', hint: 'Rücken gerade, Hantel zur Hüfte ziehen.' + HALTUNG },
  rudern_r:      { name: 'Einarmiges Rudern rechts', reps: [12, 10, 8], kg: 20, step: 2, pair: 'rudern_l', hint: 'Rücken gerade, Hantel zur Hüfte ziehen.' + HALTUNG },
  brustpresse_b: { name: 'Brustpresse', reps: [12, 10, 8], kg: 35, step: 2.5, hint: 'Kontrolliert zurück, Schultern unten.' + HALTUNG + EINARMIG },
  beinbeuger_b:  { name: 'Beinbeuger', reps: [12, 10, 10], kg: 50, step: 5, hint: 'Langsam ablassen (3 s).' },
  // bis 1.6 ein gemeinsamer Eintrag für beide Beine – bleibt für ältere Einheiten lesbar
  bulgarian:     { name: 'Bulgarian Split Squats', extra: true, reps: [10, 10], range: '8–10 je Bein', kg: 0, step: 0, bw: true, hint: 'Kurze Schrittstellung, Hand an einer Stange. Tiefe nach Kniegefühl – zugleich Balance-Training.' },
  // seit 1.7 je Bein getrennt, damit ein Seitenunterschied sichtbar wird (Verdacht 01.11.2026: rechtes Bein schwächer)
  bulgarian_l:   { name: 'Bulgarian Split Squats links', extra: true, reps: [10, 10], range: '8–10', kg: 0, step: 0, bw: true, pair: 'bulgarian_r', legacy: 'bulgarian', hint: 'Linkes Bein vorn arbeitet, rechter Fuß hinten auf der Bank. Kurze Schrittstellung, Hand an einer Stange, Tiefe nach Kniegefühl. Beide Seiten gleich viele Wiederholungen – die schwächere Seite gibt die Zahl vor. Hoch zügig, runter langsam (3 s).' },
  bulgarian_r:   { name: 'Bulgarian Split Squats rechts', extra: true, reps: [10, 10], range: '8–10', kg: 0, step: 0, bw: true, pair: 'bulgarian_l', legacy: 'bulgarian', hint: 'Rechtes Bein vorn arbeitet, linker Fuß hinten auf der Bank. Kurze Schrittstellung, Hand an einer Stange, Tiefe nach Kniegefühl. Beide Seiten gleich viele Wiederholungen – die schwächere Seite gibt die Zahl vor. Hoch zügig, runter langsam (3 s).' },
  seitheben:     { name: 'Seitheben', extra: true, reps: [15, 15], range: '12–15', kg: 5, step: 1, hint: 'Nur bis Schulterhöhe.' + HALTUNG + EINARMIG },
  beineheben:    { name: 'Beine heben / Crunch', extra: true, reps: [12, 12], kg: 0, step: 0, bw: true, hint: 'Rücken bleibt am Boden bzw. an der Lehne.' },
  // seit 1.11: Hüftmaschine – Abduktion fordernd (Di und Do, seit 1.11.1 Pflicht in der App-Vorlage), Adduktion weniger intensiv (nur Do, Zusatz)
  abduktion:     { name: 'Hüftabduktion (Maschine)', since: NEU_AB, reps: [12, 12, 12], range: '10–12', kg: 0, step: 5, hint: 'Fordernd: die letzten Wiederholungen sollen schwer fallen. Aufrecht sitzen, Rücken an der Lehne, Polster außen am Knie. Knie nach außen drücken, 1 s halten, langsam zurück (3 s).' + HALTUNG },
  adduktion:     { name: 'Hüftadduktion (Maschine)', extra: true, since: NEU_AB, reps: [15, 15], range: '12–15', kg: 0, step: 5, hint: 'Weniger intensiv als die Abduktion: leichtes Gewicht, 2–3 Wdh. „im Tank“. Polster innen am Knie, kontrolliert zusammendrücken, langsam öffnen (3 s). Nur schmerzfrei.' + HALTUNG },
  // seit 1.12: „Zuhause Mark“ an Studiotagen – Bodyweight nach Mark Lauren statt Kraft A/B im Studio
  mk_liegestuetz: { name: 'Liegestütz erhöht', home: true, reps: [12, 10, 8], range: '8–12', kg: 0, step: 0, bw: true, hint: 'Ersetzt die Brustpresse (Mark Lauren „Push-ups“): Hände auf Tisch, Bank oder Sofalehne, Körper eine Linie, langsam ablassen (2–3 s). Schaffst du überall die obere Zahl → nächstes Mal tiefere Auflage, zuletzt Boden.' + HALTUNG },
  mk_kniebeuge:   { name: 'Kniebeuge zum Stuhl', home: true, reps: [15, 12, 12], range: '12–15', kg: 0, step: 2, bw: true, hint: 'Ersetzt die Beinpresse (Mark Lauren „Squats“): Po kurz an die Stuhlkante, ohne abzusitzen. Hoch zügig, runter langsam (3 s). Zu leicht → Hantel vor die Brust (kg eintragen).' },
  mk_rudern:      { name: 'Rudern mit Band', home: true, reps: [15, 12, 12], range: '12–15', kg: 0, step: 0, bw: true, hint: 'Ersetzt die Rudermaschine (statt Mark Laurens „Let Me Ins“ am Türrahmen): Band in Brusthöhe am Türanker, Ellbogen eng zum Körper ziehen, Schulterblätter zusammen. Zu leicht → stärkeres Band oder einen Schritt weiter weg.' + HALTUNG + EINARMIG },
  mk_hueftheben:  { name: 'Hüftheben', home: true, reps: [15, 15, 15], range: '12–15', kg: 0, step: 0, bw: true, hint: 'Ersetzt Beinbeuger und Hip Thrust: Rückenlage, Füße hüftbreit, Becken hoch bis Knie–Hüfte–Schulter eine Linie bilden, oben 1 s halten. Zu leicht → einbeinig (rechts zuerst, beide Seiten gleich oft) oder Hantel aufs Becken.' },
  mk_ruecken:     { name: 'Rückenstrecken in Bauchlage', home: true, reps: [12, 12], range: '10–12', kg: 0, step: 0, bw: true, hint: 'Ersetzt die Hyperextensions: Bauchlage auf der Matte, Arme in U-Halte, Brust und Arme leicht anheben, 2 s halten. Blick zum Boden, Nacken lang.' + HALTUNG },
  mk_abduktion:   { name: 'Hüftabduktion mit Band', home: true, reps: [15, 15, 15], range: '12–15 je Seite', kg: 0, step: 0, bw: true, hint: 'Ersetzt die Abduktionsmaschine (Pflicht laut Lumedis): Band über den Knien, Seitlage, Knie 90° – oberes Knie öffnen, 1 s halten, langsam zurück. Fordernd: die letzten Wiederholungen sollen schwer fallen; zu leicht → stärkeres Band oder gestrecktes Bein seitlich heben.' },
  mk_klimmzug:    { name: 'Klimmzug mit Fußhilfe', home: true, reps: [8, 6, 6], range: '5–8', kg: 0, step: 0, bw: true, hint: 'Ersetzt den Latzug: an der Klimmzugstange, Füße auf einem Stuhl oder am Boden – nur so viel Beinhilfe wie nötig. Steigerung: weniger Hilfe, dann nur langsam ablassen (3–5 s).' + HALTUNG },
  mk_kreuzheben:  { name: 'Einbeiniges Kreuzheben', home: true, reps: [10, 10], range: '8–10 je Bein', kg: 0, step: 0, bw: true, hint: 'Ersetzt den Beinbeuger (Mark Lauren „Single-Leg Deadlift“): auf einem Bein, Oberkörper gerade nach vorn neigen, hinteres Bein lang nach hinten, anfangs eine Hand an Stuhl oder Wand. Rechts zuerst, beide Seiten gleich oft. Zugleich Balance-Training; zu leicht → Hantel in die Hand (kg eintragen).' },
  mk_adduktion:   { name: 'Hüftadduktion im Seitliegen', home: true, extra: true, reps: [15, 15], range: '12–15 je Seite', kg: 0, step: 0, bw: true, hint: 'Weniger intensiv als die Abduktion: Seitlage, oberes Bein vor dem Körper aufgestellt, unteres gestrecktes Bein langsam heben und senken (3 s). Alternativ Kissen zwischen den Knien zusammendrücken, 5 s halten. Nur schmerzfrei.' },
};

const KRAFT_A = { app: ['latzug_a', 'beinpresse', 'rudermaschine', 'brustpresse_a', 'beinbeuger_a', 'hyperext', 'abduktion'], extra: ['hipthrust', 'waden'] };
const KRAFT_B = { app: ['latzug_b', 'goblet', 'rudern_l', 'rudern_r', 'brustpresse_b', 'beinbeuger_b', 'abduktion'], extra: ['adduktion', 'bulgarian_l', 'bulgarian_r', 'seitheben', 'beineheben'] };

// Zuhause Mark an Studiotagen (seit 1.12): gleiche Muskelgruppen wie Kraft A/B, Pflicht-Abduktion, Split Squats rechts zuerst
const MARK_A = { main: ['mk_liegestuetz', 'mk_kniebeuge', 'mk_rudern', 'mk_hueftheben', 'mk_ruecken', 'mk_abduktion'], extra: ['waden'] };
const MARK_B = { main: ['mk_klimmzug', 'bulgarian_r', 'bulgarian_l', 'mk_liegestuetz', 'mk_kreuzheben', 'mk_abduktion'], extra: ['mk_adduktion', 'seitheben', 'beineheben'] };

const DEV_STUDIO = ['Ergometer', 'Rudergerät', 'Crosstrainer'];
const DEV_OUT = ['Rad outdoor', 'Gehen outdoor', 'Schwimmen', 'Nordic Walking', 'Lauf-Geh-Wechsel'];
// Trittfrequenz-Hinweis für das Ergometer (Trainingsbewertung, „Ausdauereinheiten im Detail“) – seit 1.3
const CADENCE = ' Ergometer: Trittfrequenz 80–90/min, niedrige Stufe – nach Puls steuern, nicht nach Watt.';
// Rudergerät-Hinweis (Auswertung 06.11.2026: am 05.11. ~49–51 W bei 20–21 Schlägen/min → Puls 129–133) – seit 1.6
const ROWING = ' Rudergerät: 18–22 Schläge/min gleichmäßig, Start mit 40–45 W (≈ 3:20/500 m), Widerstandsstufe immer gleich. Erste 3–5 min ganz locker, dann nach Puls ±5 W nachjustieren.';

const BALANCE = [
  'Einbeinstand 3 × 30 s je Bein (Steigerung: Augen zu, Kopf langsam drehen, weiche Matte)',
  'Tandemgang 2 × 10 Schritte vor- und rückwärts (Ferse direkt vor die Zehen)',
  'Ausfallschritt rückwärts langsam 2 × 6 je Bein, 2 s Pause unten',
];
// Sonntag zuhause (seit 1.8): „Zuhause Claude“ = Zone-2-Zirkel mit Band und Hanteln,
// „Zuhause Mark“ = Mark-Lauren-Videos mit Balance, Griff und Stretch. Intervalle gibt es zuhause nicht.
const HOME_A_STATIONS = [
  'Marschieren mit hohen Knien und Armschwung',
  'Rudern mit dem Band (Band in Brusthöhe befestigen, z. B. Türanker)',
  'Ausfallschritt rückwärts im Wechsel, langsam',
  'Schulterdrücken mit leichten Hanteln im Wechsel',
  'Kniebeuge zum Stuhl mit leichter Hantel – hoch zügig, runter langsam',
];
const HOME_MOBILITY = [
  'Katze-Kuh',
  'Hüftbeuger-Dehnung im Kniestand',
  'Taube',
  'Brustwirbelsäule drehen im Vierfüßlerstand',
  'Schulterblätter nach hinten-unten ziehen',
];
// Haltungsübungen zuhause (seit 1.11): Mo, Mi, Fr und So – jeden 2. Tag im Wechsel mit den Studiotagen
const HALTUNG_LIST = [
  'Frontziehen mit Theraband – 2 × 15: Arme gestreckt auf Brusthöhe, eng am Körper nach hinten-unten ziehen; Brustbein hoch, Handgelenke gerade',
  'Rudern mit Theraband – 2 × 15: Ellbogen 90°, eng am Körper nach hinten ziehen, Schulterblätter zusammen, Schultern weg von den Ohren',
  'Außenrotation mit Theraband – 2 × 15 je Arm: Oberarm am Körper (Handtuch einklemmen), Ellbogen 90°, Unterarm ca. 90° nach außen drehen',
  'Bodendrücken in Rückenlage – 2 × 10 s halten: Arme lang, Schultern, Hinterkopf (Kinn leicht zurück) und Lendenwirbelsäule in den Boden drücken',
];
const HALTUNG_BLOCK = { type: 'check', key: 'haltung', since: NEU_AB, label: 'Haltungsübungen zuhause', detail: '~10 min · 2 × 15, Pause 45–60 s · Knie leicht gebeugt, Brustbein hoch, Schultern nach hinten-unten', list: HALTUNG_LIST };
const isHome = mode => mode === 'homeClaude' || mode === 'homeMark';
const roundsText = min => { const x = Math.round(min / 5) / 2; return `${Math.floor(x)}${x % 1 ? '½' : ''}`; };
const CIRCUIT = [
  'Kniebeuge zum Stuhl – 12',
  'Liegestütz an Tisch oder Bank – 10',
  'Rudern mit Band oder Handtuch – 12',
  'Ausfallschritt rückwärts – 8 je Bein',
  'Unterarmstütz – 30 s',
];

// ---------- Wochen ----------
// anhang: Zone 2 nach Kraft Di/Do · mi: Mittwoch draußen · so: Sonntag Zone 2 · iv: [Anzahl, Minuten]
const PHASE_NAMES = { 1: 'Grundlage', 2: 'Intervalle einführen', 3: 'Aufbau' };
const WEEKS = [
  { phase: 1, nr: 1, anhang: 15, mi: 30, so: 35, sets: 2 },
  { phase: 1, nr: 2, anhang: 15, mi: 35, so: 40, sets: 3 },
  { phase: 1, nr: 3, anhang: 20, mi: 45, so: 50, sets: 3 },
  { phase: 1, nr: 4, anhang: 10, mi: 30, so: 35, sets: 2, deload: true },
  { phase: 2, nr: 5, anhang: 20, mi: 45, iv: [4, 2], sets: 3 },
  { phase: 2, nr: 6, anhang: 20, mi: 45, iv: [4, 3], sets: 3 },
  { phase: 2, nr: 7, anhang: 20, mi: 45, iv: [4, 3], sets: 3 },
  { phase: 2, nr: 8, anhang: 15, mi: 30, so: 35, sets: 2, deload: true },
  { phase: 3, nr: 9, anhang: 20, mi: 45, iv: [4, 4], sets: 3 },
  { phase: 3, nr: 10, anhang: 20, mi: 50, iv: [4, 4], sets: 3 },
  { phase: 3, nr: 11, anhang: 20, mi: 50, iv: [4, 4], sets: 3 },
  { phase: 3, nr: 12, anhang: 15, mi: 35, so: 35, sets: 2, deload: true },
];
const IV_HR = { 2: '145–155', 3: '150–160' };

const ivMinutes = w => 10 + w.iv[0] * w.iv[1] + (w.iv[0] - 1) * 3 + 5;
const sundayMinutes = w => (w.iv ? ivMinutes(w) : w.so);
const weekTarget = w => 2 * w.anhang + w.mi + sundayMinutes(w);

// Plan-Woche für den Kalenderwochen-Index ab der Startwoche (0 = Woche mit dem Starttag)
function weekAt(settings, index) {
  const startMonday = mondayOf(settings.startDate);
  const cleared = monday => !!settings.freigabe && mondayOf(settings.freigabe) < monday;
  let pos = settings.startPos || 0, waitCount = 0, week = null;
  for (let k = 0; k <= index; k++) {
    const monday = addDays(startMonday, 7 * k);
    if (pos < 4) week = { ...WEEKS[pos++] };
    else if (!cleared(monday)) week = { ...WEEKS[waitCount++ % 4 === 3 ? 3 : 2], waiting: true };
    else if (pos < 12) week = { ...WEEKS[pos++] };
    else week = { ...WEEKS[8 + ((pos++ - 12) % 4)], repeat: true };
    week.monday = monday;
  }
  return week;
}

const DAY_KINDS = ['walk', 'krafta', 'z2out', 'kraftb', 'opt', 'free', 'sunday'];

function dayInfo(settings, date) {
  if (!settings.startDate) return { kind: 'setup', date };
  if (date < settings.startDate) return { kind: 'pre', date };
  const index = Math.floor(daysBetween(mondayOf(settings.startDate), date) / 7);
  return { kind: DAY_KINDS[weekday(date)], date, index, week: weekAt(settings, index) };
}

function weekLabel(w) {
  if (w.waiting) return w.deload ? 'Phase 1 · Entlastung' : 'Phase 1 · fortsetzen';
  return `Phase ${w.phase} · Woche ${w.nr}${w.repeat ? ' (Wiederholung)' : ''}`;
}
function weekNotes(w) {
  const notes = [w.waiting ? 'Ärztliche Freigabe ausstehend – noch keine Intervalle' : PHASE_NAMES[w.phase]];
  if (w.deload) notes.push('Entlastung: Ausdauer −30 %, Kraft nur 2 Sätze mit gleichen Gewichten');
  else if (w.sets === 2) notes.push('Kraft mit 2 Sätzen je Übung');
  if (w.repeat) notes.push('12-Wochen-Plan abgeschlossen – Phase 3 läuft weiter');
  return notes;
}

const isKraft = kind => kind === 'krafta' || kind === 'kraftb';
const isMain = kind => isKraft(kind) || kind === 'z2out' || kind === 'sunday';

function dayTitle(day, mode = 'normal') {
  const w = day.week;
  switch (day.kind) {
    case 'walk':   return { title: 'Frei', sub: day.date >= NEU_AB ? 'Haltungsübungen zuhause · nach dem Essen 10–15 min gehen' : 'Alltag: nach dem Essen 10–15 min gehen' };
    case 'krafta': return mode === 'minimal'
      ? { title: 'Minimalprogramm', sub: 'Kraftzirkel ohne Geräte statt Kraft A', dur: '20–40 min' }
      : mode === 'homeMark' ? { title: 'Zuhause Mark · Kraft A', sub: 'Bodyweight nach Mark Lauren statt Studio + Zone 2', dur: '~60 min' }
      : { title: 'Kraft A + Zone 2', sub: 'Studio · App „Ganzkörper mit Beinpresse“', dur: '~80 min' };
    case 'z2out':  return { title: 'Zone 2 draußen', sub: 'Rad, zügig gehen mit Steigungen oder Schwimmbad', dur: `${w.mi} min` };
    case 'kraftb': return mode === 'minimal'
      ? { title: 'Minimalprogramm', sub: 'Kraftzirkel ohne Geräte statt Kraft B', dur: '20–40 min' }
      : mode === 'homeMark' ? { title: 'Zuhause Mark · Kraft B', sub: 'Bodyweight nach Mark Lauren statt Studio + Zone 2', dur: '~60 min' }
      : { title: 'Kraft B + Zone 2', sub: 'Studio · App „Ganzkörper mit Goblet Squats“', dur: '~80 min' };
    case 'opt':    return { title: 'Frei – optional locker', sub: day.date >= NEU_AB ? 'Haltungsübungen zuhause · 30–45 min draußen, kein Muss' : '30–45 min draußen, kein Muss' };
    case 'free':   return { title: 'Frei', sub: 'Wochenplanung & Einkauf – Ruhetag vor dem Sonntag' };
    case 'sunday':
      if (mode === 'homeClaude') return { title: 'Zuhause Claude · Zirkel', sub: 'Zone-2-Zirkel mit Band und Hanteln + Balance + Griff + Mobility', dur: `~${sundayMinutes(w) + 25} min` };
      if (mode === 'homeMark') return { title: 'Zuhause Mark · Bodyweight', sub: 'Prep Cals + Cal. Session + Balance + Griff + Stretch', dur: `~${Math.max(sundayMinutes(w), 40) + 15} min` };
      return w.iv && mode !== 'easy'
      ? { title: `Studio · Intervalle ${w.iv[0]} × ${w.iv[1]} min`, sub: 'Ergometer, Rudergerät oder Crosstrainer + Balance + Yoga', dur: `~${sundayMinutes(w) + 15} min` }
      : { title: 'Studio · Zone 2', sub: 'Ergometer, Rudergerät oder Crosstrainer + Balance + Yoga', dur: `~${sundayMinutes(w) + 15} min` };
  }
  return { title: '', sub: '' };
}

function kraftHint(w) {
  if (w.deload) return 'Entlastung: nur 2 Sätze, gleiche Gewichte · Satzpause 60–90 s.';
  if (w.phase === 1) return 'Satzpause 60–90 s · 1–2 Wdh. „im Tank“ · Anstrengung 7–8 von 10.';
  return 'Satzpause 60–90 s · Doppelte Progression: alle Sätze am oberen Ende sauber geschafft → nächstes Mal mehr Gewicht. 1–2 Wdh. „im Tank“.';
}

// Ablauf einer Einheit als Liste von Bausteinen; Bausteine mit „since“ erst ab diesem Tag (seit 1.11)
function blocksFor(day, mode = 'normal') {
  const isNew = b => b.since || (b.type === 'ex' && EX[b.id].since);
  return blocksForAll(day, mode).filter(b => !isNew(b) || day.date >= isNew(b));
}
function blocksForAll(day, mode = 'normal') {
  const w = day.week;
  const sets = mode === 'easy' ? 2 : w.sets;
  const strength = ids => ids.map(id => ({ type: 'ex', id, sets: Math.min(EX[id].reps.length, sets) }));
  const balance = { type: 'check', key: 'balance', label: 'Balance-Block', detail: '5 min', list: BALANCE };
  const minimal = [
    { type: 'circuit' },
    { type: 'cardio', key: 'gehen', label: 'Zügig gehen (wenn Zeit)', min: 20, dev: ['Gehen outdoor', ...DEV_OUT.filter(d => d !== 'Gehen outdoor')], hint: 'Ersetzt den Ausdauer-Anhang der ausgefallenen Studioeinheit.' },
  ];
  switch (day.kind) {
    case 'walk':
      return [HALTUNG_BLOCK, { type: 'check', key: 'walk', label: 'Nach dem Essen gehen', detail: '10–15 min' }];
    case 'krafta':
    case 'kraftb': {
      if (mode === 'minimal') return minimal;
      const a = day.kind === 'krafta';
      if (mode === 'homeMark') {
        const m = a ? MARK_A : MARK_B;
        const tagged = (ids, tag) => strength(ids).map(b => ({ ...b, tag }));
        return [
          { type: 'check', key: 'warmup', label: 'Aufwärmen', detail: '5–8 min · auf der Stelle marschieren, Arm- und Hüftkreisen, 10 lockere Kniebeugen' },
          balance,
          { type: 'head', label: a ? 'Kraft A zuhause · Bodyweight' : 'Kraft B zuhause · Bodyweight', hint: kraftHint(w) + ' Bodyweight: Fortschritt über die schwerere Stufe aus dem Übungshinweis statt über mehr Gewicht.' },
          ...tagged(m.main, 'Zuhause'),
          a ? { type: 'check', key: 'hang', label: 'Hängen an der Klimmzugstange', detail: '3 × 20–30 s (Füße dürfen den Boden berühren) – Griffkraft' }
            : { type: 'check', key: 'bandpull', label: 'Band auseinanderziehen', detail: '2 × 15 · Arme gestreckt auf Brusthöhe, Schulterblätter zusammen' + HALTUNG },
          { type: 'head', label: 'Zusatzübungen', hint: 'Bei Zeitmangel zuerst hier kürzen.' },
          ...tagged(m.extra, 'Zusatz'),
          { type: 'cardio', key: 'anhang', label: 'Zone 2 · Ausdauer-Anhang', min: w.anhang, dev: ['Gehen outdoor', 'Marschieren / Treppe', 'Mark Lauren'],
            hint: 'Zügig gehen ab Haustür oder Treppe, Puls ~115–130. Alternativ ein Mark-Lauren-Video (Prep Cals) – Puls im Blick behalten.' },
        ];
      }
      const k = a ? KRAFT_A : KRAFT_B;
      return [
        { type: 'check', key: 'warmup', label: 'Aufwärmen', detail: a ? '8 min Ergometer locker' : '8 min Rudergerät oder Crosstrainer locker (Rudergerät ca. 35 W, Puls unter 120)' },
        balance,
        { type: 'head', label: a ? 'Kraft A · App-Vorlage' : 'Kraft B · App-Vorlage', hint: kraftHint(w) },
        ...strength(k.app),
        { type: 'head', label: 'Zusatzübungen', hint: 'Im Anschluss an die App-Einheit. Bei Zeitmangel zuerst hier kürzen.' },
        ...strength(k.extra),
        { type: 'cardio', key: 'anhang', label: 'Zone 2 · Ausdauer-Anhang', min: w.anhang,
          dev: a ? DEV_STUDIO : ['Rudergerät', 'Crosstrainer', 'Ergometer'],
          hint: 'Bewusst locker: Puls ~115–130, ganze Sätze sprechen. Erst Kraft, dann Ausdauer.', z2: true },
      ];
    }
    case 'z2out':
      return [{ type: 'cardio', key: 'mi', label: 'Zone 2 draußen', min: w.mi, dev: DEV_OUT,
        hint: 'Erst 5 min ganz locker. Puls ~115–130. Auf der Watch als „Outdoor“-Training aufzeichnen – nur das liefert VO₂max-Schätzungen. Schlechtes Wetter: Nordic Walking, hügelig gehen oder Schwimmbad.' }, HALTUNG_BLOCK];
    case 'opt':
      return [{ type: 'cardio', key: 'fr', label: 'Optional: Zone 2 draußen', min: 30, dev: DEV_OUT,
        hint: 'Nur wenn Kopf und Zeit es hergeben – Puffer für Ausgefallenes, kein Pflichtprogramm.' }, HALTUNG_BLOCK];
    case 'free':
      return [];
    case 'sunday': {
      const yoga = { type: 'check', key: 'yoga', label: 'Yoga / Mobility', detail: '10 min · Hüfte, Rücken, Schultern' };
      const min = sundayMinutes(w);
      const ivNote = w.iv ? ' In Intervallwochen zuhause nur Zone 2 – Intervalle zuhause erst nach der ärztlichen Freigabe.' : '';
      if (mode === 'homeClaude') {
        return [
          { type: 'check', key: 'warmup', label: 'Aufwärmen', detail: '5 min · marschieren, Arm- und Hüftkreisen, leichtes Rudern mit dem Band' },
          { type: 'cardio', key: 'so', label: 'Zone-2-Zirkel zuhause', min, dev: ['Zirkel', 'Gehen outdoor', 'Marschieren / Treppe'],
            list: HOME_A_STATIONS, listLabel: 'Stationen',
            hint: `5 Stationen je 2 min ohne Pause = 1 Runde (10 min) – heute ${roundsText(min)} Runden. Puls ~115–130: darüber langsamer oder leichter, darunter mehr Tempo. Gewichte bewusst leicht – Ziel ist der Puls, nicht die Kraft. Watch: „Gemischtes Cardio“.${ivNote}` },
          balance,
          { type: 'check', key: 'hang', label: 'Hängen an der Klimmzugstange', detail: '3 × 20–30 s (Füße dürfen den Boden berühren) · Band auseinanderziehen 2 × 15' },
          { type: 'check', key: 'yoga', label: 'Mobility auf der Matte', detail: '10 min', list: HOME_MOBILITY },
          HALTUNG_BLOCK,
        ];
      }
      if (mode === 'homeMark') {
        return [
          { type: 'check', key: 'prepcals', label: 'Prep Cals', rot: [3, 'Prep Cals'], detail: 'Mark Lauren · Prep Calisthenics · ca. 19 min · 60 s Arbeit / 10 s Pause · Übergänge Liegen–Knien–Stehen, Krabbeln, Step-ups' },
          { type: 'check', key: 'calsession', label: 'Cal. Session', rot: [10, 'Cal. Session'], detail: 'Mark Lauren · Calisthenics Sessions · ca. 20 min · über ~135 Puls ohne Sprung (marschieren statt Jumping Jacks, Kniebeuge ohne Hüpfer, gehen statt Low Knee Run)' },
          { type: 'cardio', key: 'so', label: 'Bewegungszeit gesamt', min, dev: ['Mark Lauren', 'Gehen outdoor', 'Marschieren / Treppe'],
            hint: `Minuten und Ø-Puls aus der Watch („Gemischtes Cardio“) eintragen.${min > 40 ? ` Heute ${min} min: nach den beiden Videos noch ${min - 40} min zügig marschieren, gern auf der Treppe oder ab Haustür.` : ''} Ziel-Puls ~115–135.${ivNote}` },
          balance,
          { type: 'check', key: 'hang', label: 'Hängen an der Klimmzugstange', detail: '3 × 20–30 s (Füße dürfen den Boden berühren)' },
          { type: 'check', key: 'yoga', label: 'Stretch', rot: [3, 'Stretch'], detail: 'Mark Lauren · Dehnübungen (DE) · laut Video – eine andere Nummer ist genauso gut' },
          HALTUNG_BLOCK,
        ];
      }
      if (w.iv && mode !== 'easy') {
        return [
          { type: 'intervals', n: w.iv[0], d: w.iv[1], hr: IV_HR[w.phase] },
          { type: 'cardio', key: 'so', label: 'Ausdauer gesamt', min: ivMinutes(w), dev: DEV_STUDIO,
            hint: `10 min einrollen · ${w.iv[0]} × ${w.iv[1]} min zügig-hart mit je 3 min locker · 5–10 min ausrollen.` },
          balance, yoga, HALTUNG_BLOCK,
        ];
      }
      return [
        { type: 'cardio', key: 'so', label: 'Zone 2 · Studio', min: sundayMinutes(w), dev: DEV_STUDIO,
          hint: 'Erste 5 min ganz locker, dann gleichmäßig ~115–130. Geräte gern abwechseln.', z2: true },
        balance, yoga, HALTUNG_BLOCK,
      ];
    }
  }
  return [];
}
