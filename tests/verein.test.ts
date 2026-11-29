// Vereinsmodule: Sollstellung, SEPA-Datei, Kassenbericht, Betrag in Worten – rein gerechnet, ohne Datenbank.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sollstellung, teilbetraege, zeitraeume, type Eintrag } from '../src/module/beitraege/soll';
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
  assert.deepEqual(zeitraeume(2027, 'jaehrlich', 15), [{ name: '2027', anfang: '2027-01-01', ende: '2027-12-31', faellig: '2027-01-15' }]);
  const q = zeitraeume(2028, 'vierteljaehrlich', 31);
  assert.deepEqual(q.map((z) => z.name), ['2028 Q1', '2028 Q2', '2028 Q3', '2028 Q4']);
  assert.equal(q[0]!.ende, '2028-03-31'); assert.equal(q[0]!.faellig, '2028-01-28', 'Tag höchstens 28');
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
