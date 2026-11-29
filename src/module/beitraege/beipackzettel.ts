// Modul Beiträge: Sollstellung je Jahr, offene Posten, Mahnstufen und SEPA-Lastschriftläufe.
import type { Beipackzettel } from '../../kern/modul';
import type { ObjektModell } from '../../kern/modell';
import { MITGLIEDER_LESEN, MITGLIEDER_SCHREIBEN } from '../mitglieder/beipackzettel';

const KASSE = MITGLIEDER_SCHREIBEN;   // Vorstand und Kassenwart:in

export const beitrag: ObjektModell = {
  name: 'beitrag', titel: 'Beitrag', titelMehrzahl: 'Beiträge', anzeigeFeld: 'zeitraum', sortierFeld: 'faellig', ersatzName: ['jahr'],
  rechte: { lesen: MITGLIEDER_LESEN, schreiben: KASSE, loeschen: KASSE },
  felder: [
    { name: 'mitglied', titel: 'Mitglied', art: 'verweis', ziel: 'mitglied', pflicht: true, inListe: true, breite: 200, gruppe: 'Beitrag' },
    { name: 'zeitraum', titel: 'Zeitraum', art: 'text', pflicht: true, inListe: true, breite: 110, kartenBreite: 3, gruppe: 'Beitrag' },
    { name: 'jahr', titel: 'Jahr', art: 'text', inListe: true, breite: 80, kartenBreite: 3, gruppe: 'Beitrag' },
    { name: 'betrag', titel: 'Betrag in €', art: 'zahl', pflicht: true, inListe: true, breite: 110, kartenBreite: 3, gruppe: 'Beitrag', einheit: 'waehrung' },
    { name: 'waehrung', titel: 'Währung', art: 'text', verborgen: true },
    { name: 'faellig', titel: 'Fällig am', art: 'datum', inListe: true, breite: 110, kartenBreite: 3, gruppe: 'Beitrag' },
    { name: 'stand', titel: 'Stand', art: 'auswahl', inListe: true, breite: 110, kartenBreite: 3, gruppe: 'Zahlung', optionen: [
      { wert: 'offen', titel: 'offen' }, { wert: 'im_lauf', titel: 'im Lastschriftlauf' }, { wert: 'bezahlt', titel: 'bezahlt' },
      { wert: 'zurueck', titel: 'Rücklastschrift' }, { wert: 'erlassen', titel: 'erlassen' },
    ] },
    { name: 'zahlart', titel: 'Zahlart', art: 'auswahl', spalte: true, kartenBreite: 3, gruppe: 'Zahlung', optionen: [
      { wert: 'lastschrift', titel: 'SEPA-Lastschrift' }, { wert: 'ueberweisung', titel: 'Überweisung' }, { wert: 'bar', titel: 'bar' },
    ] },
    { name: 'bezahlt_am', titel: 'Bezahlt am', art: 'datum', spalte: true, kartenBreite: 3, gruppe: 'Zahlung' },
    { name: 'mahnstufe', titel: 'Mahnstufe', art: 'auswahl', spalte: true, kartenBreite: 3, gruppe: 'Zahlung', optionen: [
      { wert: '0', titel: '–' }, { wert: '1', titel: 'Zahlungserinnerung' }, { wert: '2', titel: '1. Mahnung' }, { wert: '3', titel: '2. Mahnung' },
    ] },
    { name: 'lauf', titel: 'Lastschriftlauf', art: 'verweis', ziel: 'lastschrift', spalte: true, gruppe: 'Zahlung' },
    { name: 'notiz', titel: 'Notiz', art: 'langtext', gruppe: 'Notiz' },
    { name: 'kennung', titel: 'Kennung der Sollstellung', art: 'text', verborgen: true },   // „Mitglied|Zeitraum“ (soll.ts) – nichts doppelt
  ],
};

export const lastschrift: ObjektModell = {
  name: 'lastschrift', titel: 'Lastschriftlauf', titelMehrzahl: 'Lastschriftläufe', anzeigeFeld: 'name', sortierFeld: 'einzug',
  rechte: { lesen: KASSE, schreiben: KASSE, loeschen: KASSE },
  felder: [
    { name: 'name', titel: 'Bezeichnung (z. B. Beiträge 2027)', art: 'text', pflicht: true, inListe: true, breite: 220 },
    { name: 'einzug', titel: 'Einzug am', art: 'datum', pflicht: true, inListe: true, breite: 110, kartenBreite: 3 },
    { name: 'stand', titel: 'Stand', art: 'auswahl', inListe: true, breite: 130, kartenBreite: 3, optionen: [
      { wert: 'entwurf', titel: 'Entwurf' }, { wert: 'datei', titel: 'Datei erzeugt' }, { wert: 'eingezogen', titel: 'eingezogen und gebucht' },
    ] },
    { name: 'zweck', titel: 'Verwendungszweck ({zeitraum} {nr} {name} werden ersetzt)', art: 'text' },
    { name: 'notiz', titel: 'Notiz', art: 'langtext' },
  ],
};

export const beitraege: Beipackzettel = {
  id: 'beitraege',
  handy: 'ansicht',
  zeichen: 'rechnung',
  farbe: '#2f9e44',
  name: 'Beiträge',
  version: '0.1.0',
  beschreibung: 'Sollstellung der Mitgliedsbeiträge, offene Posten, Mahnungen und SEPA-Lastschrift.',
  braucht: ['mitglieder', 'verwaltung'],
  objekte: [beitrag, lastschrift],
  // Bankverbindung und Gläubiger-ID des Vereins – für die Lastschriftdatei
  ergaenzt: [{ objekt: 'buero', felder: [
    { name: 'glaeubiger_id', titel: 'Gläubiger-Identifikationsnummer (Bundesbank)', art: 'text', gruppe: 'Bankverbindung' },
    { name: 'iban', titel: 'IBAN des Vereinskontos', art: 'text', kartenBreite: 4, gruppe: 'Bankverbindung' },
    { name: 'bic', titel: 'BIC', art: 'text', kartenBreite: 2, gruppe: 'Bankverbindung' },
    { name: 'bank', titel: 'Bank', art: 'text', gruppe: 'Bankverbindung' },
  ] }],
  ausdrucke: [{
    id: 'beitraege.mahnung', titel: 'Zahlungserinnerung', objekt: 'beitrag', dateiname: 'Zahlungserinnerung {zeitraum} {mitglied}', fuss: '{buero} · Zahlungserinnerung',
    bloecke: [
      { id: 'kopf', art: 'briefkopf' },
      { id: 'titel', art: 'titel', text: 'Zahlungserinnerung', unter: 'Mitgliedsbeitrag {zeitraum}' },
      { id: 'anrede', art: 'absatz', text: 'Hallo {mitglied},\n\nfür den Zeitraum {zeitraum} ist dein Mitgliedsbeitrag von {betrag} € seit dem {faellig} offen. Vielleicht ist die Zahlung untergegangen – bitte überweise den Betrag in den nächsten 14 Tagen auf unser Vereinskonto. Hast du inzwischen gezahlt, betrachte dieses Schreiben bitte als gegenstandslos.' },
      { id: 'angaben', art: 'felder', felder: ['zeitraum', 'betrag', 'faellig'] },
      { id: 'gruss', art: 'absatz', text: 'Vielen Dank und sportliche Grüße\n\nder Vorstand' },
    ],
  }],
  ansichten: [
    { id: 'offen', titel: 'Offene Beiträge', abschnitt: 'Beiträge', zeichen: 'glocke', objekt: 'beitrag', filter: { stand: 'offen' }, baum: ['jahr'],
      hilfe: 'Alles, was noch nicht bezahlt ist. „Sollstellung …“ legt die Beiträge eines Jahres für alle beitragspflichtigen Mitglieder an – mehrfach aufrufen legt nichts doppelt an.' },
    { id: 'alle', titel: 'Alle Beiträge', abschnitt: 'Beiträge', zeichen: 'liste', objekt: 'beitrag', baum: ['jahr', 'stand'] },
    { id: 'laeufe', titel: 'Lastschriftläufe', abschnitt: 'SEPA', zeichen: 'export', objekt: 'lastschrift',
      hilfe: 'Ein Lauf sammelt die offenen Lastschrift-Beiträge bis zu einem Fälligkeitsdatum. „SEPA-Datei“ erzeugt die Datei für das Online-Banking (pain.008). Nach dem Einzug „Als eingezogen buchen“: die Beiträge werden bezahlt, die Summe kommt als eine Buchung in die Kasse.' },
  ],
};
