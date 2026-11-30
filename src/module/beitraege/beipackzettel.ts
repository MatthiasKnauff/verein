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
    { name: 'art', titel: 'Art', art: 'auswahl', inListe: true, breite: 110, kartenBreite: 3, gruppe: 'Beitrag', optionen: [
      { wert: 'basis', titel: 'Beitrag' }, { wert: 'bonus', titel: 'Bonus' }, { wert: 'aufnahme', titel: 'Aufnahmegebühr' }, { wert: 'startgeld', titel: 'Startgeld' }, { wert: 'sonst', titel: 'sonstiges' },
    ] },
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

// Bonus: ein Katalog der Leistungen in Punkten – Zusatzleistungen kosten Punkte (z. B. Saisonkarte, Startpass), Mitarbeit bringt
// Punkte (z. B. Übungsleitung, Helfen bei Veranstaltungen); verrechnet wird mit dem Beitrag des Folgejahres (soll.ts)
export const leistung: ObjektModell = {
  name: 'leistung', titel: 'Bonusleistung', titelMehrzahl: 'Bonusleistungen', anzeigeFeld: 'name',
  rechte: { lesen: MITGLIEDER_LESEN, schreiben: KASSE, loeschen: KASSE },
  felder: [
    { name: 'name', titel: 'Name (z. B. Saisonkarte Freibad, Übungsleitung je Saison)', art: 'text', pflicht: true, eindeutig: true, inListe: true, breite: 260 },
    { name: 'art', titel: 'Art', art: 'auswahl', inListe: true, breite: 200, kartenBreite: 3, optionen: [
      { wert: 'kosten', titel: 'Zusatzleistung (kostet Punkte)' }, { wert: 'gutschrift', titel: 'Mitarbeit (bringt Punkte)' }] },
    { name: 'punkte', titel: 'Punkte', art: 'zahl', pflicht: true, inListe: true, breite: 90, kartenBreite: 3 },
    { name: 'max_jahr', titel: 'Höchstens Punkte im Jahr (leer: ohne Grenze)', art: 'zahl', spalte: true, kartenBreite: 3, wenn: { art: ['gutschrift'] } },
    { name: 'frist', titel: 'Nächste Bestellfrist beim Verband (Erinnerung 14 Tage vorher)', art: 'datum', spalte: true, kartenBreite: 3, wenn: { art: ['kosten'] } },
    { name: 'erinnern', titel: 'Erinnert wird', art: 'verweis', ziel: 'benutzer', verborgen: true },   // wer die Frist gesetzt hat (Regel in server/erinnerung.ts)
    { name: 'notiz', titel: 'Notiz', art: 'langtext' },
  ],
};

export const punkte: ObjektModell = {
  name: 'punkte', titel: 'Bonuspunkte', titelMehrzahl: 'Bonuspunkte', anzeigeFeld: 'leistung', sortierFeld: 'datum', ersatzName: ['jahr'],
  rechte: { lesen: MITGLIEDER_LESEN, schreiben: [...KASSE, 'uebungsleitung'], loeschen: KASSE },
  felder: [
    { name: 'mitglied', titel: 'Mitglied', art: 'verweis', ziel: 'mitglied', pflicht: true, inListe: true, breite: 200 },
    { name: 'leistung', titel: 'Mitarbeit', art: 'verweis', ziel: 'leistung', pflicht: true, inListe: true, breite: 220 },
    { name: 'jahr', titel: 'Jahr', art: 'text', inListe: true, breite: 80, kartenBreite: 2 },
    { name: 'anzahl', titel: 'Anzahl (Tage, Starts …)', art: 'zahl', inListe: true, breite: 90, kartenBreite: 2 },
    { name: 'datum', titel: 'Datum', art: 'datum', inListe: true, breite: 110, kartenBreite: 2 },
    { name: 'notiz', titel: 'Notiz', art: 'text', spalte: true },
    { name: 'kennung', titel: 'Kennung (z. B. aus einer Startmeldung)', art: 'text', verborgen: true },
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
  objekte: [beitrag, lastschrift, leistung, punkte],
  // Bankverbindung und Gläubiger-ID des Vereins – für die Lastschriftdatei
  ergaenzt: [{ objekt: 'mitglied', felder: [
    { name: 'zusatzleistungen', titel: 'Bestellte Zusatzleistungen (wiederkehrend bis auf Widerruf)', art: 'mehrfach', ziel: 'leistung', spalte: true, gruppe: 'Mitgliedschaft' },
  ] }, { objekt: 'buero', felder: [
    { name: 'punktwert', titel: 'Bonus: Wert eines Punkts in € (leer: kein Bonus)', art: 'zahl', kartenBreite: 3, gruppe: 'Beiträge' },
    { name: 'bonus_hoechst', titel: 'Bonus: höchstens Punkte im Jahr', art: 'zahl', kartenBreite: 3, gruppe: 'Beiträge' },
    { name: 'glaeubiger_id', titel: 'Gläubiger-Identifikationsnummer (Bundesbank)', art: 'text', gruppe: 'Bankverbindung' },
    { name: 'iban', titel: 'IBAN des Vereinskontos', art: 'text', kartenBreite: 4, gruppe: 'Bankverbindung' },
    { name: 'bic', titel: 'BIC', art: 'text', kartenBreite: 2, gruppe: 'Bankverbindung' },
    { name: 'bank', titel: 'Bank', art: 'text', gruppe: 'Bankverbindung' },
  ] }],
  ausdrucke: [{
    // Aufnahmeantrag wie auf Papier, mit Zusatzleistungen und SEPA-Lastschriftmandat: ausgefüllt aus der Karte – oder leer zum
    // Ausfüllen (Vorlage „leer“); unterschreiben in der Vorschau. Hier bei den Beiträgen, weil er deren Felder am Mitglied braucht.
    id: 'beitraege.aufnahme', titel: 'Aufnahmeantrag', objekt: 'mitglied', dateiname: 'Aufnahmeantrag {nachname} {vorname}', fuss: '{buero} · Aufnahmeantrag',
    vorlageTitel: 'ausgefüllt',
    bloecke: [
      { id: 'kopf', art: 'briefkopf' },
      { id: 'titel', art: 'titel', text: 'Aufnahmeantrag' },
      { id: 'antrag', art: 'absatz', text: 'Hiermit beantrage ich die Aufnahme als Mitglied in den Verein {buero.name} – eine Abschrift der Satzung und der gültigen Beitragsordnung habe ich erhalten und zur Kenntnis genommen.' },
      { id: 'person', art: 'felder', felder: ['nachname', 'vorname', 'geburtsdatum', 'taetigkeit', 'beruf', 'strasse', 'plz', 'ort', 'email', 'telefon', 'mobil'] },
      { id: 'zusatz', art: 'felder', felder: ['zusatzleistungen'] },
      { id: 'mandat', art: 'absatz', text: 'SEPA-Lastschriftmandat: Ich ermächtige den {buero.name}, Zahlungen von meinem Konto mittels Lastschrift einzuziehen. Zugleich weise ich mein Kreditinstitut an, die vom {buero.name} auf mein Konto gezogenen Lastschriften einzulösen. Hinweis: Ich kann innerhalb von acht Wochen, beginnend mit dem Belastungsdatum, die Erstattung des belasteten Betrages verlangen. Es gelten dabei die mit meinem Kreditinstitut vereinbarten Bedingungen. Gläubiger-Identifikationsnummer: {buero.glaeubiger_id}' },
      { id: 'konto', art: 'felder', felder: ['kontoinhaber', 'iban', 'bic', 'mandat_ref'] },
      { id: 'einwilligung', art: 'haken', titel: 'Einwilligungen', felder: ['foto_ok', 'daten_ok'] },
      { id: 'unterschrift', art: 'unterschriften', parteien: ['Antragsteller:in', 'Erziehungsberechtigte (bei Jugendlichen unter 18 Jahren)'] },
    ],
    vorlagen: [{ id: 'leer', titel: 'leer zum Ausfüllen', bloecke: [
      { id: 'kopf_leer', art: 'briefkopf' },
      { id: 'titel_leer', art: 'titel', text: 'Aufnahmeantrag' },
      { id: 'antrag_leer', art: 'absatz', text: 'Hiermit beantrage ich die Aufnahme als Mitglied in den Verein {buero.name} – eine Abschrift der Satzung und der gültigen Beitragsordnung habe ich erhalten und zur Kenntnis genommen.' },
      { id: 'person_leer', art: 'felder', felder: ['nachname', 'vorname', 'geburtsdatum', 'taetigkeit', 'beruf', 'strasse', 'plz', 'ort', 'email', 'telefon', 'mobil'], linien: ['nachname', 'vorname', 'geburtsdatum', 'taetigkeit', 'beruf', 'strasse', 'plz', 'ort', 'email', 'telefon', 'mobil'] },
      { id: 'zusatz_leer', art: 'felder', felder: ['zusatzleistungen'], linien: ['zusatzleistungen'] },
      { id: 'mandat_leer', art: 'absatz', text: 'SEPA-Lastschriftmandat: Ich ermächtige den {buero.name}, Zahlungen von meinem Konto mittels Lastschrift einzuziehen. Zugleich weise ich mein Kreditinstitut an, die vom {buero.name} auf mein Konto gezogenen Lastschriften einzulösen. Hinweis: Ich kann innerhalb von acht Wochen, beginnend mit dem Belastungsdatum, die Erstattung des belasteten Betrages verlangen. Es gelten dabei die mit meinem Kreditinstitut vereinbarten Bedingungen. Gläubiger-Identifikationsnummer: {buero.glaeubiger_id}' },
      { id: 'konto_leer', art: 'felder', felder: ['kontoinhaber', 'iban', 'bic', 'mandat_ref'], linien: ['kontoinhaber', 'iban', 'bic', 'mandat_ref'] },
      { id: 'einwilligung_leer', art: 'haken', titel: 'Einwilligungen', felder: ['foto_ok', 'daten_ok'] },
      { id: 'unterschrift_leer', art: 'unterschriften', parteien: ['Antragsteller:in', 'Erziehungsberechtigte (bei Jugendlichen unter 18 Jahren)'] },
    ] }],
  }, {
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
    { id: 'punkte', titel: 'Bonuspunkte', abschnitt: 'Bonus', zeichen: 'erledigt', objekt: 'punkte', baum: ['jahr'],
      hilfe: 'Gutgeschriebene Punkte für Mitarbeit (Übungsleitung, Helfen, Starts). Sie werden mit dem Bonusbeitrag des Folgejahres verrechnet – je Leistung höchstens ihr Jahreshöchstwert, nie mehr als der Bonus selbst.' },
    { id: 'leistungen', titel: 'Bonusleistungen', abschnitt: 'Einstellungen', zeichen: 'liste', objekt: 'leistung',
      hilfe: 'Der Katalog: Zusatzleistungen kosten Punkte (am Mitglied als „bestellt“ eingetragen, jedes Jahr wieder), Mitarbeit bringt Punkte. Wert eines Punkts und Höchstwert unter Verwaltung → Verein.' },
    { id: 'laeufe', titel: 'Lastschriftläufe', abschnitt: 'SEPA', zeichen: 'export', objekt: 'lastschrift',
      hilfe: 'Ein Lauf sammelt die offenen Lastschrift-Beiträge bis zu einem Fälligkeitsdatum. „SEPA-Datei“ erzeugt die Datei für das Online-Banking (pain.008). Nach dem Einzug „Als eingezogen buchen“: die Beiträge werden bezahlt, die Summe kommt als eine Buchung in die Kasse.' },
  ],
};
