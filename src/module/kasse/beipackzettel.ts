// Modul Kasse: Konten (Bank, Barkasse), Buchungen nach den vier Sphären des gemeinnützigen Vereins, Kassenbericht,
// Zuwendungsbestätigungen nach amtlichem Muster. Umsatzsteuer je Verein einstellbar (Kleinunternehmer oder regelbesteuert).
import type { Beipackzettel } from '../../kern/modul';
import type { ObjektModell } from '../../kern/modell';
import type { Druckquelle } from '../../kern/druck';
import { MITGLIEDER_SCHREIBEN } from '../mitglieder/beipackzettel';
import { SPHAEREN, geld, inWorten } from './rechnen';

const KASSE = MITGLIEDER_SCHREIBEN;   // Vorstand und Kassenwart:in

export const konto: ObjektModell = {
  name: 'konto', titel: 'Konto', titelMehrzahl: 'Konten', anzeigeFeld: 'name',
  rechte: { lesen: KASSE, schreiben: KASSE, loeschen: ['vorstand'] },
  felder: [
    { name: 'name', titel: 'Name (z. B. Girokonto, Barkasse, Sparbuch)', art: 'text', pflicht: true, eindeutig: true, inListe: true, breite: 220 },
    { name: 'art', titel: 'Art', art: 'auswahl', inListe: true, breite: 120, kartenBreite: 3, optionen: [{ wert: 'bank', titel: 'Bank' }, { wert: 'bar', titel: 'Barkasse' }, { wert: 'sonst', titel: 'sonstiges' }] },
    { name: 'iban', titel: 'IBAN', art: 'text', kartenBreite: 3, wenn: { art: ['bank'] } },
    { name: 'anfangsbestand', titel: 'Eröffnungsbestand in €', art: 'zahl', kartenBreite: 3 },
    { name: 'anfangsdatum', titel: 'Stand vom', art: 'datum', kartenBreite: 3 },
    { name: 'notiz', titel: 'Notiz', art: 'langtext' },
  ],
};

export const buchung: ObjektModell = {
  name: 'buchung', titel: 'Buchung', titelMehrzahl: 'Buchungen', anzeigeFeld: 'text', sortierFeld: 'datum', ersatzName: ['kategorie', 'datum'],
  rechte: { lesen: KASSE, schreiben: KASSE, loeschen: KASSE },
  eingeklappt: ['Zuwendung'],
  felder: [
    { name: 'datum', titel: 'Datum', art: 'datum', pflicht: true, inListe: true, breite: 105, kartenBreite: 3, gruppe: 'Buchung' },
    { name: 'beleg', titel: 'Beleg-Nr.', art: 'text', inListe: true, breite: 90, kartenBreite: 3, gruppe: 'Buchung' },
    { name: 'art', titel: 'Einnahme / Ausgabe', art: 'auswahl', inListe: true, breite: 110, kartenBreite: 3, gruppe: 'Buchung', optionen: [{ wert: 'einnahme', titel: 'Einnahme' }, { wert: 'ausgabe', titel: 'Ausgabe' }] },
    { name: 'betrag', titel: 'Betrag (brutto) in €', art: 'zahl', pflicht: true, inListe: true, breite: 110, kartenBreite: 3, gruppe: 'Buchung' },
    { name: 'text', titel: 'Buchungstext', art: 'text', inListe: true, breite: 260, gruppe: 'Buchung' },
    { name: 'konto', titel: 'Konto', art: 'verweis', ziel: 'konto', pflicht: true, inListe: true, breite: 130, kartenBreite: 3, gruppe: 'Buchung' },
    { name: 'sphaere', titel: 'Sphäre', art: 'auswahl', inListe: true, breite: 170, kartenBreite: 3, gruppe: 'Zuordnung', optionen: SPHAEREN },
    { name: 'kategorie', titel: 'Kategorie (z. B. Mitgliedsbeiträge, Spenden, Hallenmiete)', art: 'text', vorschlagen: true, inListe: true, breite: 170, gruppe: 'Zuordnung' },
    { name: 'steuersatz', titel: 'Umsatzsteuer in %', art: 'auswahl', spalte: true, kartenBreite: 3, gruppe: 'Zuordnung', wenn: { sphaere: ['vermoegen', 'zweckbetrieb', 'wgb'] },
      optionen: [{ wert: '', titel: 'steuerfrei / ohne' }, { wert: '7', titel: '7 %' }, { wert: '19', titel: '19 %' }] },
    { name: 'mitglied', titel: 'Mitglied', art: 'verweis', ziel: 'mitglied', spalte: true, gruppe: 'Zuordnung' },
    { name: 'zuwendung', titel: 'Zuwendung (für die Zuwendungsbestätigung)', art: 'auswahl', spalte: true, gruppe: 'Zuwendung', optionen: [
      { wert: '', titel: 'keine' }, { wert: 'geld', titel: 'Geldzuwendung (Spende)' }, { wert: 'beitrag', titel: 'Mitgliedsbeitrag' }, { wert: 'sach', titel: 'Sachzuwendung' },
    ] },
    { name: 'spender', titel: 'Zuwendende:r aus den Mitgliedern', art: 'verweis', ziel: 'mitglied', gruppe: 'Zuwendung', wenn: { zuwendung: ['geld', 'beitrag', 'sach'] } },
    { name: 'spender_anschrift', titel: 'Name und Anschrift (wenn kein Mitglied)', art: 'langtext', gruppe: 'Zuwendung', wenn: { zuwendung: ['geld', 'beitrag', 'sach'] } },
    { name: 'sache', titel: 'Genaue Bezeichnung der Sache (Alter, Zustand, Kaufpreis …)', art: 'langtext', gruppe: 'Zuwendung', wenn: { zuwendung: ['sach'] } },
    { name: 'verzicht', titel: 'Verzicht auf Erstattung von Aufwendungen', art: 'ja_nein', gruppe: 'Zuwendung', wenn: { zuwendung: ['geld', 'beitrag'] } },
    { name: 'bestaetigt_am', titel: 'Bestätigung ausgestellt am', art: 'datum', spalte: true, kartenBreite: 3, gruppe: 'Zuwendung', wenn: { zuwendung: ['geld', 'beitrag', 'sach'] } },
    { name: 'notiz', titel: 'Notiz', art: 'langtext', gruppe: 'Notiz' },
    { name: 'kennung', titel: 'Kennung (z. B. aus dem Lastschriftlauf)', art: 'text', verborgen: true },
  ],
};

/** Angaben zur Zuwendung für den Ausdruck: Betrag, in Worten, Tag – und wer zugewendet hat (Mitglied oder freie Anschrift). */
export const DRUCKQUELLEN: Record<string, Druckquelle> = {
  'kasse.zuwendung': {
    braucht: [{ objekt: 'mitglied', feld: 'id', wert: 'spender' }],
    tabellen: (hole, e) => {
      const m = e.werte.spender ? hole('mitglied', 'id', String(e.werte.spender))[0]?.werte : undefined;
      const wer = m ? [[m.titel, m.vorname, m.nachname].filter(Boolean).join(' '), m.strasse, [m.plz, m.ort].filter(Boolean).join(' ')].filter(Boolean).join(', ')
        : String(e.werte.spender_anschrift ?? '').replace(/\n+/g, ', ');
      const betrag = Number(e.werte.betrag ?? 0);
      return [{ spalten: [{ titel: 'Angabe' }, { titel: '' }], zeilen: [
        { zellen: ['Name und Anschrift des Zuwendenden', wer || '–'] },
        { zellen: [e.werte.zuwendung === 'sach' ? 'Wert der Zuwendung' : 'Betrag der Zuwendung – in Ziffern', geld(betrag)] },
        { zellen: ['– in Buchstaben', inWorten(betrag)] },
        { zellen: ['Tag der Zuwendung', String(e.werte.datum ?? '').split('-').reverse().join('.')] },
        ...(e.werte.zuwendung === 'sach' ? [{ zellen: ['Bezeichnung der Sache', String(e.werte.sache ?? '')] }]
          : [{ zellen: ['Verzicht auf die Erstattung von Aufwendungen', e.werte.verzicht ? 'ja' : 'nein'] }]),
      ] }];
    },
  },
};

export const kasse: Beipackzettel = {
  id: 'kasse',
  handy: 'ansicht',
  zeichen: 'baudaten',
  farbe: '#e8590c',
  name: 'Kasse',
  version: '0.1.0',
  beschreibung: 'Konten, Buchungen nach Sphären, Kassenbericht und Zuwendungsbestätigungen.',
  braucht: ['mitglieder', 'verwaltung'],
  objekte: [konto, buchung],
  // Steuerliche Angaben des Vereins – für die Zuwendungsbestätigung und die Umsatzsteuer der Buchungen
  ergaenzt: [{ objekt: 'buero', eingeklappt: ['Steuer'], felder: [
    { name: 'umsatzsteuer', titel: 'Umsatzsteuer', art: 'auswahl', gruppe: 'Steuer', optionen: [
      { wert: 'klein', titel: 'Kleinunternehmer (§ 19 UStG)' }, { wert: 'regel', titel: 'regelbesteuert' }] },
    { name: 'finanzamt', titel: 'Finanzamt', art: 'text', kartenBreite: 3, gruppe: 'Steuer' },
    { name: 'steuernummer', titel: 'Steuernummer', art: 'text', kartenBreite: 3, gruppe: 'Steuer' },
    { name: 'freistellung_datum', titel: 'Freistellungsbescheid vom', art: 'datum', kartenBreite: 3, gruppe: 'Steuer' },
    { name: 'freistellung_zeitraum', titel: 'für den Veranlagungszeitraum', art: 'text', kartenBreite: 3, gruppe: 'Steuer' },
    { name: 'zwecke', titel: 'Begünstigte Zwecke laut Bescheid (z. B. Förderung des Sports)', art: 'langtext', gruppe: 'Steuer' },
  ] }],
  ausdrucke: [{
    id: 'kasse.zuwendung', titel: 'Zuwendungsbestätigung', objekt: 'buchung', dateiname: 'Zuwendungsbestätigung {datum} {beleg}', fuss: '{buero} · Zuwendungsbestätigung',
    bloecke: [
      { id: 'kopf', art: 'briefkopf' },
      { id: 'titel', art: 'titel', text: 'Bestätigung über Zuwendungen', unter: 'im Sinne des § 10b des Einkommensteuergesetzes an eine der in § 5 Abs. 1 Nr. 9 des Körperschaftsteuergesetzes bezeichneten Körperschaften' },
      { id: 'aussteller', art: 'absatz', text: 'Aussteller (Bezeichnung und Anschrift der steuerbegünstigten Einrichtung): {buero.name}, {buero.strasse}, {buero.plz} {buero.ort}' },
      { id: 'angaben', art: 'berechnet', quelle: 'kasse.zuwendung', titel: '' },
      { id: 'freistellung', art: 'absatz', text: 'Wir sind wegen Förderung {buero.zwecke} nach dem Freistellungsbescheid bzw. nach der Anlage zum Körperschaftsteuerbescheid des Finanzamtes {buero.finanzamt}, StNr. {buero.steuernummer}, vom {buero.freistellung_datum} für den letzten Veranlagungszeitraum {buero.freistellung_zeitraum} nach § 5 Abs. 1 Nr. 9 des Körperschaftsteuergesetzes von der Körperschaftsteuer und nach § 3 Nr. 6 des Gewerbesteuergesetzes von der Gewerbesteuer befreit.' },
      { id: 'verwendung', art: 'absatz', text: 'Es wird bestätigt, dass die Zuwendung nur zur Förderung {buero.zwecke} verwendet wird.' },
      { id: 'unterschrift', art: 'unterschriften', parteien: ['Unterschrift des Zuwendungsempfängers'] },
      { id: 'hinweis', art: 'absatz', text: 'Hinweis: Wer vorsätzlich oder grob fahrlässig eine unrichtige Zuwendungsbestätigung erstellt oder veranlasst, dass Zuwendungen nicht zu den in der Zuwendungsbestätigung angegebenen steuerbegünstigten Zwecken verwendet werden, haftet für die entgangene Steuer (§ 10b Abs. 4 EStG, § 9 Abs. 3 KStG, § 9 Nr. 5 GewStG). Diese Bestätigung wird nicht als Nachweis für die steuerliche Berücksichtigung der Zuwendung anerkannt, wenn das Datum des Freistellungsbescheides länger als 5 Jahre bzw. das Datum der Feststellung der Einhaltung der satzungsmäßigen Voraussetzungen nach § 60a Abs. 1 AO länger als 3 Jahre seit Ausstellung des Bescheides zurückliegt (§ 63 Abs. 5 AO).' },
    ],
  }],
  ansichten: [
    { id: 'buchungen', titel: 'Buchungen', abschnitt: 'Kasse', zeichen: 'rechnung', objekt: 'buchung',
      linksFilter: [{ feld: 'konto', titel: 'Konten', art: 'Konto', alle: 'Alle' }, { feld: 'sphaere', titel: 'Sphären', art: 'Sphäre' }, { feld: 'kategorie', titel: 'Kategorien', art: 'Kategorie', suche: true }],
      hilfe: 'Jede Einnahme und Ausgabe mit Beleg, Konto, Sphäre und Kategorie. Beiträge aus einem Lastschriftlauf kommen als eine Buchung herein. Bei Spenden unter „Zuwendung“ die Art wählen – dann lässt sich unten die Zuwendungsbestätigung drucken.' },
    { id: 'bericht', titel: 'Kassenbericht', abschnitt: 'Kasse', zeichen: 'bericht',
      hilfe: 'Der Bericht für die Mitgliederversammlung: je Konto Anfangsbestand, Einnahmen, Ausgaben und Endbestand; je Sphäre die Kategorien. Dazu der Blick auf die Grenzen der Kleinunternehmerregelung.' },
    { id: 'konten', titel: 'Konten', abschnitt: 'Einstellungen', zeichen: 'einstellungen', objekt: 'konto' },
  ],
};
