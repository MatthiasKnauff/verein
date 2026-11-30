// Vereinsmodule: Sollstellung, SEPA-Datei, Kassenbericht, Betrag in Worten – rein gerechnet, ohne Datenbank.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bonusPunkte, klasseZuPruefen, sollstellung, teilbetraege, zeitraeume, type Eintrag } from '../src/module/beitraege/soll';
import { vereinsanteil } from '../src/module/wettkaempfe/beipackzettel';
import { glaeubigerIdGueltig, ibanGueltig, lastschriftDatei, pruefen, sepaText } from '../src/module/beitraege/sepa';
import { GRENZE_VORJAHR, inWorten, kassenbericht } from '../src/module/kasse/rechnen';
import { register } from '../src/module';

test('Module des Vereins sind im Register, Ergänzungen am Verein da', () => {
  assert.deepEqual(register.module.map((m) => m.id).slice(0, 3), ['mitglieder', 'beitraege', 'kasse']);
  const verein = register.modell('buero')!;
  for (const f of ['glaeubiger_id', 'iban', 'umsatzsteuer', 'steuernummer', 'zwecke']) assert.ok(verein.felder.some((x) => x.name === f), f);
  assert.equal(verein.titel, 'Verein');
});

test('Zeiträume und Teilbeträge: Summe bleibt der Jahresbeitrag, Monatsenden stimmen', () => {
  assert.deepEqual(zeitraeume(2027, 'jaehrlich', 15), [{ name: '2027', anfang: '2027-01-01', ende: '2027-12-31', faellig: '2027-01-15', monate: 12 }]);
  const q = zeitraeume(2028, 'vierteljaehrlich', 31);
  assert.deepEqual(q.map((z) => z.name), ['2028 Q1', '2028 Q2', '2028 Q3', '2028 Q4']);
  assert.equal(q[0]!.ende, '2028-03-31'); assert.equal(q[0]!.faellig, '2028-01-31', 'fällig am 31.');
  assert.equal(zeitraeume(2027, 'monatlich', 31)[1]!.faellig, '2027-02-28', 'im Februar der Monatsletzte');
  assert.equal(zeitraeume(2028, 'monatlich')[1]!.ende, '2028-02-29', 'Schaltjahr');
  const t = teilbetraege(100, 12);
  assert.equal(Math.round(t.reduce((s, x) => s + x, 0) * 100) / 100, 100);
  assert.equal(t[0], 8.37); assert.equal(t[1], 8.33);
});

test('Sollstellung: nur Beitragspflichtige im Zeitraum, nichts doppelt', () => {
  const klassen = [{ id: 'k1', werte: { jahresbeitrag: 96, turnus: 'jaehrlich' } }, { id: 'k2', werte: { jahresbeitrag: 48, turnus: 'halbjaehrlich' } }];
  const M: Eintrag[] = [
    { id: 'a', werte: { status: 'aktiv', beitragsklasse: 'k1', eintritt: '2020-01-01', zahlart: 'lastschrift' } },
    { id: 'b', werte: { status: 'ehren', beitragsklasse: 'k1' } },                                   // Ehrenmitglied zahlt nicht
    { id: 'c', werte: { status: 'jugend', beitragsklasse: 'k2', eintritt: '2027-08-01' } },          // erst ab dem zweiten Halbjahr
    { id: 'd', werte: { status: 'aktiv', beitragsklasse: 'k1', austritt: '2026-12-31' } },           // vorher ausgetreten
    { id: 'e', werte: { status: 'aktiv', beitragsklasse: null } },                                   // über die Familie
  ];
  const neu = sollstellung(2027, M, klassen, []);
  assert.deepEqual(neu.map((w) => `${w.mitglied}|${w.zeitraum}|${w.betrag}`), ['a|2027|96', 'c|2027 H2|24']);
  assert.equal(neu[0]!.zahlart, 'lastschrift'); assert.equal(neu[1]!.zahlart, 'lastschrift', 'ohne Angabe Lastschrift');
  const nochmal = sollstellung(2027, M, klassen, neu.map((w, i) => ({ id: String(i), werte: w })));
  assert.equal(nochmal.length, 0, 'zweimal aufgerufen legt nichts doppelt an');
});

test('SEPA: IBAN und Gläubiger-ID prüfen, Datei mit Summe und Zeichensatz', () => {
  assert.ok(ibanGueltig('DE02 1203 0000 0000 2020 51'));
  assert.ok(!ibanGueltig('DE02120300000000202052'));
  assert.ok(!ibanGueltig('DE0212030000000020205'), 'deutsche IBAN hat 22 Stellen');
  assert.ok(glaeubigerIdGueltig('DE98ZZZ09999999999'));
  assert.ok(!glaeubigerIdGueltig('DE99ZZZ09999999999'));
  assert.equal(sepaText('Jürgen Größe & Söhne'), 'Juergen Groesse Soehne');
  const g = { name: 'TV Musterstadt e.V.', iban: 'DE02120300000000202051', glaeubigerId: 'DE98ZZZ09999999999' };
  const e = [{ endToEnd: '0001-2027', betrag: 96, mandat: '0001', mandatDatum: '2015-03-01', name: 'Anna Müller', iban: 'DE02120300000000202051', zweck: 'Beitrag 2027' },
    { endToEnd: '0004-2027 H1', betrag: 24.5, mandat: '0004', mandatDatum: '2023-05-10', name: 'Lea Probe', iban: 'DE02120300000000202051', zweck: 'Beitrag 2027 H1' }];
  assert.deepEqual(pruefen(g, e), []);
  assert.ok(pruefen({ ...g, glaeubigerId: '' }, e).some((f) => f.includes('Gläubiger-ID')));
  assert.ok(pruefen(g, [{ ...e[0]!, mandatDatum: '' }]).some((f) => f.includes('Mandat')));
  const x = lastschriftDatei(g, e, '2027-01-15', 'Beitraege 2027', new Date('2027-01-02T10:00:00Z'));
  assert.match(x, /<NbOfTxs>2<\/NbOfTxs><CtrlSum>120\.50<\/CtrlSum>/);
  assert.match(x, /<ReqdColltnDt>2027-01-15<\/ReqdColltnDt>/);
  assert.match(x, /<Nm>Anna Mueller<\/Nm>/);
  assert.match(x, /<Othr><Id>NOTPROVIDED<\/Id><\/Othr>/, 'ohne BIC');
  assert.match(x, /pain\.008\.001\.08/);
});

test('Kassenbericht: Bestände je Konto, Sphären, Grenze der Kleinunternehmerregelung', () => {
  const konten = [{ id: 'g', werte: { name: 'Girokonto', anfangsbestand: 1000 } }, { id: 'b', werte: { name: 'Barkasse', anfangsbestand: 50 } }];
  const B: Eintrag[] = [
    { id: '1', werte: { datum: '2026-06-01', art: 'einnahme', betrag: 30000, konto: 'g', sphaere: 'wgb', kategorie: 'Sommerfest' } },
    { id: '2', werte: { datum: '2027-01-15', art: 'einnahme', betrag: 960, konto: 'g', sphaere: 'ideell', kategorie: 'Mitgliedsbeiträge' } },
    { id: '3', werte: { datum: '2027-02-01', art: 'ausgabe', betrag: 200.5, konto: 'g', sphaere: 'ideell', kategorie: 'Hallenmiete' } },
    { id: '4', werte: { datum: '2027-03-01', art: 'einnahme', betrag: 107, konto: 'b', sphaere: 'wgb', kategorie: 'Getränke', steuersatz: '7' } },
  ];
  const r = kassenbericht(2027, konten, B, true);
  assert.deepEqual(r.konten.map((k) => [k.name, k.anfang, k.ende]), [['Girokonto', 31000, 31759.5], ['Barkasse', 50, 157]]);
  assert.equal(r.ergebnis, 866.5);
  assert.equal(r.sphaeren.find((s) => s.wert === 'ideell')!.kategorien.length, 2);
  assert.equal(r.umsatz, 100, 'netto ohne 7 % Umsatzsteuer');
  assert.ok(r.umsatzVorjahr > GRENZE_VORJAHR && r.hinweise.length === 1, 'Hinweis: Vorjahr über 25.000 €');
  assert.equal(kassenbericht(2027, konten, B, false).hinweise.length, 0, 'regelbesteuert: kein Hinweis');
});

test('Betrag in Worten wie auf der Zuwendungsbestätigung', () => {
  assert.equal(inWorten(1), 'ein Euro');
  assert.equal(inWorten(21), 'einundzwanzig Euro');
  assert.equal(inWorten(101), 'einhunderteins Euro');
  assert.equal(inWorten(150), 'einhundertfünfzig Euro');
  assert.equal(inWorten(1250.5), 'eintausendzweihundertfünfzig Euro fünfzig Cent');
  assert.equal(inWorten(12.01), 'zwölf Euro eins Cent');
});

test('Beitragsordnung: anteilig ab Eintrittsmonat, Aufnahmegebühr, Bonus mit Gutschrift aus dem Vorjahr', () => {
  const klassen: Eintrag[] = [{ id: 'erw', werte: { jahresbeitrag: 80, turnus: 'jaehrlich', faellig_tag: 31, aufnahme: 5, anteilig: true } }];
  const leistungen: Eintrag[] = [
    { id: 'karte', werte: { art: 'kosten', punkte: 60 } }, { id: 'pass', werte: { art: 'kosten', punkte: 40 } }, { id: 'extra', werte: { art: 'kosten', punkte: 30 } },
    { id: 'helfen', werte: { art: 'gutschrift', punkte: 20 } }, { id: 'liga', werte: { art: 'gutschrift', punkte: 20, max_jahr: 40 } },
  ];
  const punkte: Eintrag[] = [
    { id: 'p1', werte: { mitglied: 'alt', leistung: 'liga', jahr: '2026', anzahl: 3 } },     // 60 Punkte, aber höchstens 40
    { id: 'p2', werte: { mitglied: 'alt', leistung: 'helfen', jahr: '2026', anzahl: 1 } },   // 20
    { id: 'p3', werte: { mitglied: 'alt', leistung: 'helfen', jahr: '2025', anzahl: 5 } },   // anderes Jahr – zählt nicht
  ];
  const M: Eintrag[] = [
    { id: 'neu', werte: { status: 'aktiv', beitragsklasse: 'erw', eintritt: '2027-05-10', zusatzleistungen: 'pass' } },
    { id: 'alt', werte: { status: 'aktiv', beitragsklasse: 'erw', eintritt: '2015-01-01', zusatzleistungen: 'karte,pass,extra' } },
  ];
  const regel = { punktwert: 0.5, hoechst: 100 };
  const w = sollstellung(2027, M, klassen, [], { leistungen, punkte, regel });
  const von = (m: string, art: string) => w.find((x) => x.mitglied === m && x.art === art);
  assert.equal(von('neu', 'basis')!.betrag, 53.33, '8 von 12 Monaten (Mai bis Dezember)');
  assert.equal(von('neu', 'basis')!.faellig, '2027-01-31');
  assert.equal(von('neu', 'aufnahme')!.betrag, 5);
  assert.equal(von('neu', 'bonus')!.betrag, 20, 'Bonus immer ganz: 40 Punkte × 0,50 €');
  assert.equal(von('alt', 'basis')!.betrag, 80);
  assert.equal(von('alt', 'aufnahme'), undefined, 'Aufnahmegebühr nur im Eintrittsjahr');
  assert.deepEqual(bonusPunkte(M[1]!, 2027, leistungen, punkte, 100), { kosten: 100, gutschrift: 60, bonus: 40 }, '130 Punkte gedeckelt auf 100, Gutschrift 40 + 20');
  assert.equal(von('alt', 'bonus')!.betrag, 20);
  assert.equal(sollstellung(2027, M, klassen, w.map((x, i) => ({ id: String(i), werte: x })), { leistungen, punkte, regel }).length, 0, 'nichts doppelt');
  // Gutschrift höher als der Bonus: kein Guthaben, nur null
  assert.equal(bonusPunkte({ id: 'alt', werte: { zusatzleistungen: 'pass' } }, 2027, leistungen, punkte, 100).bonus, 0);
});

test('Hinweis: älter als die Klasse vorsieht; Startgeld: Verein übernimmt bis zum Betrag der Klasse', () => {
  const klassen: Eintrag[] = [{ id: 'jug', werte: { name: 'Jugend', bis_alter: 18 } }];
  const M: Eintrag[] = [
    { id: 'a', werte: { status: 'jugend', beitragsklasse: 'jug', geburtsdatum: '2009-03-01' } },   // wird 2027 18 – passt noch
    { id: 'b', werte: { status: 'jugend', beitragsklasse: 'jug', geburtsdatum: '2008-12-31' } },   // wird 19
  ];
  assert.deepEqual(klasseZuPruefen(2027, M, klassen).map((x) => [x.mitglied.id, x.alter]), [['b', 19]]);
  assert.equal(vereinsanteil(28, { startgeld_max: 25 }), 25);
  assert.equal(vereinsanteil(18.5, { startgeld_max: 25 }), 18.5);
  assert.equal(vereinsanteil(28, {}), 0);
});

test('Ausdrucke: Zuwendungsbestätigung mit Datum der Vereinsdaten als TT.MM.JJJJ, Aufnahmeantrag leer mit Mandat', async () => {
  const { druckSeite } = await import('../src/kern/druck');
  const { DRUCKQUELLEN } = await import('../src/module/druckquellen');
  const text = (h: string) => h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const daten = (werte: Record<string, unknown>, quelle?: string) => ({ werte, projekt: '', kinder: () => [], bild: () => '', modell: (o: string) => register.modell(o)!,
    verweis: (_z: string, i: string) => i, buero: { name: 'Musterverein e.V.', zwecke: 'des Sports', freistellung_datum: '2025-04-01', glaeubiger_id: 'DE98ZZZ09999999999' },
    berechnet: (b: string) => (quelle && b === 'angaben' ? DRUCKQUELLEN[quelle]!.tabellen(() => [], { id: 'x', werte } as never) : []) });
  const z = register.ausdrucke.find((a) => a.id === 'kasse.zuwendung')!;
  const t = text(druckSeite(z, register.modell('buchung')!, daten({ datum: '2027-03-01', betrag: 150, zuwendung: 'geld', spender_anschrift: 'Anna Muster' }, 'kasse.zuwendung') as never, {}));
  assert.match(t, /vom 01\.04\.2025/); assert.match(t, /einhundertfünfzig Euro/); assert.match(t, /Förderung des Sports/);
  const a = register.ausdrucke.find((x) => x.id === 'beitraege.aufnahme')!;
  const l = text(druckSeite(a, register.modell('mitglied')!, daten({}) as never, { 'seite.vorlage': 'leer' }));
  assert.match(l, /Geburtsdatum/); assert.match(l, /SEPA-Lastschriftmandat/); assert.match(l, /DE98ZZZ09999999999/);
});
