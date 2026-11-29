// Modul Mitglieder: wer im Verein ist – Stammdaten, Status, Abteilungen, Beitragsklasse, SEPA-Mandat, Einwilligungen.
// Beiträge und Kasse (eigene Module) bauen darauf auf; das Modul macht auch allein Sinn (Mitgliederliste, Jubiläen, Geburtstage).
import type { Beipackzettel } from '../../kern/modul';
import type { ObjektModell } from '../../kern/modell';
import { ALLE } from '../../kern/rechte';

/** Wer Mitgliederdaten sieht und ändert – ab Werk; der Verein stellt es unter Verwaltung → Rollen & Rechte um. */
export const MITGLIEDER_LESEN = ['vorstand', 'kassenwart', 'uebungsleitung'];
export const MITGLIEDER_SCHREIBEN = ['vorstand', 'kassenwart'];

/** Status, die Beiträge zahlen (Sollstellung, module/beitraege/soll.ts) – Ehrenmitglieder und Ausgetretene nicht. */
export const STATUS_ZAHLT = ['aktiv', 'passiv', 'jugend'];

export const abteilung: ObjektModell = {
  name: 'abteilung', titel: 'Abteilung', titelMehrzahl: 'Abteilungen', anzeigeFeld: 'name',
  rechte: { lesen: ALLE, schreiben: ['vorstand'], loeschen: ['vorstand'] },
  felder: [
    { name: 'name', titel: 'Name der Abteilung oder Gruppe', art: 'text', pflicht: true, eindeutig: true, inListe: true, breite: 240 },
    { name: 'leitung', titel: 'Leitung', art: 'verweis', ziel: 'mitglied', inListe: true, breite: 200 },
    { name: 'beschreibung', titel: 'Beschreibung (Trainingszeiten, Ort …)', art: 'langtext' },
  ],
};

export const beitragsklasse: ObjektModell = {
  name: 'beitragsklasse', titel: 'Beitragsklasse', titelMehrzahl: 'Beitragsklassen', anzeigeFeld: 'name',
  rechte: { lesen: ALLE, schreiben: MITGLIEDER_SCHREIBEN, loeschen: ['vorstand'] },
  felder: [
    { name: 'name', titel: 'Name (z. B. Erwachsene, Jugend, Familie)', art: 'text', pflicht: true, eindeutig: true, inListe: true, breite: 220 },
    { name: 'jahresbeitrag', titel: 'Jahresbeitrag in €', art: 'zahl', pflicht: true, inListe: true, breite: 130, kartenBreite: 3 },
    { name: 'turnus', titel: 'Fällig', art: 'auswahl', inListe: true, breite: 140, kartenBreite: 3, optionen: [
      { wert: 'jaehrlich', titel: 'jährlich' }, { wert: 'halbjaehrlich', titel: 'halbjährlich' },
      { wert: 'vierteljaehrlich', titel: 'vierteljährlich' }, { wert: 'monatlich', titel: 'monatlich' },
    ] },
    { name: 'faellig_tag', titel: 'Fällig am Tag des Zeitraums (1–31, sonst Monatsletzter)', art: 'zahl', kartenBreite: 3 },
    { name: 'aufnahme', titel: 'Aufnahmegebühr in €', art: 'zahl', kartenBreite: 3 },
    { name: 'anteilig', titel: 'Im Eintrittsjahr anteilig ab dem Eintrittsmonat', art: 'ja_nein', kartenBreite: 3 },
    { name: 'bis_alter', titel: 'Gilt bis zum Alter (Hinweis bei der Sollstellung)', art: 'zahl', kartenBreite: 3 },
    { name: 'notiz', titel: 'Notiz (z. B. für wen die Klasse gilt)', art: 'langtext' },
  ],
};

export const mitglied: ObjektModell = {
  name: 'mitglied', titel: 'Mitglied', titelMehrzahl: 'Mitglieder', anzeigeFeld: 'nachname', nameMit: ['vorname'], sortierFeld: 'nachname',
  rechte: { lesen: MITGLIEDER_LESEN, schreiben: MITGLIEDER_SCHREIBEN, loeschen: ['vorstand'] },
  eingeklappt: ['Bankverbindung', 'Einwilligungen', 'Notiz'],
  felder: [
    { name: 'nr', titel: 'Mitgliedsnummer', art: 'text', eindeutig: true, inListe: true, breite: 90, kurz: 'Nr.', kartenBreite: 2, gruppe: 'Mitglied' },
    { name: 'anrede', titel: 'Anrede', art: 'auswahl', kartenBreite: 1, gruppe: 'Mitglied', optionen: [{ wert: '', titel: '–' }, { wert: 'Frau', titel: 'Frau' }, { wert: 'Herr', titel: 'Herr' }] },
    { name: 'titel', titel: 'Titel', art: 'text', vorschlagen: true, kartenBreite: 1, gruppe: 'Mitglied' },
    { name: 'vorname', titel: 'Vorname', art: 'text', inListe: true, breite: 140, kartenBreite: 2, gruppe: 'Mitglied' },
    { name: 'nachname', titel: 'Nachname', art: 'text', pflicht: true, inListe: true, breite: 170, kartenBreite: 3, gruppe: 'Mitglied' },
    { name: 'geburtsdatum', titel: 'Geburtsdatum', art: 'datum', spalte: true, kartenBreite: 3, gruppe: 'Mitglied' },
    { name: 'taetigkeit', titel: 'Schule / Ausbildung / Beruf', art: 'auswahl', spalte: true, kartenBreite: 3, gruppe: 'Mitglied', optionen: [
      { wert: '', titel: '–' }, { wert: 'schule', titel: 'Schüler:in' }, { wert: 'studium', titel: 'Student:in' }, { wert: 'ausbildung', titel: 'Azubi' }, { wert: 'beruf', titel: 'berufstätig' },
    ] },
    { name: 'beruf', titel: 'Beruf', art: 'text', vorschlagen: true, spalte: true, kartenBreite: 3, gruppe: 'Mitglied' },
    { name: 'erziehungsberechtigt', titel: 'Erziehungsberechtigte (bei Mitgliedern unter 18)', art: 'text', gruppe: 'Mitglied' },
    { name: 'status', titel: 'Status', art: 'auswahl', inListe: true, breite: 120, kartenBreite: 3, gruppe: 'Mitgliedschaft', optionen: [
      { wert: 'aktiv', titel: 'aktiv' }, { wert: 'passiv', titel: 'passiv / fördernd' }, { wert: 'jugend', titel: 'Jugend' },
      { wert: 'ehren', titel: 'Ehrenmitglied' }, { wert: 'ausgetreten', titel: 'ausgetreten' },
    ] },
    { name: 'eintritt', titel: 'Eintritt', art: 'datum', inListe: true, breite: 110, kartenBreite: 3, gruppe: 'Mitgliedschaft' },
    { name: 'antrag_datum', titel: 'Aufnahmeantrag vom', art: 'datum', spalte: true, kartenBreite: 3, gruppe: 'Mitgliedschaft' },
    { name: 'satzung_erhalten', titel: 'Satzung und Beitragsordnung erhalten', art: 'ja_nein', kartenBreite: 3, gruppe: 'Mitgliedschaft' },
    { name: 'austritt', titel: 'Austritt zum', art: 'datum', spalte: true, kartenBreite: 3, gruppe: 'Mitgliedschaft' },
    { name: 'austritt_grund', titel: 'Grund des Austritts', art: 'text', vorschlagen: true, kartenBreite: 3, gruppe: 'Mitgliedschaft', wenn: { status: ['ausgetreten'] } },
    { name: 'abteilungen', titel: 'Abteilungen', art: 'mehrfach', ziel: 'abteilung', inListe: true, breite: 180, gruppe: 'Mitgliedschaft' },
    { name: 'funktion', titel: 'Funktion im Verein (z. B. 1. Vorsitz, Kassenprüfung)', art: 'text', vorschlagen: true, spalte: true, gruppe: 'Mitgliedschaft' },
    { name: 'beitragsklasse', titel: 'Beitragsklasse (leer: kein eigener Beitrag, z. B. über die Familie)', art: 'verweis', ziel: 'beitragsklasse', spalte: true, gruppe: 'Mitgliedschaft' },
    { name: 'familie', titel: 'Familienmitgliedschaft über', art: 'verweis', ziel: 'mitglied', gruppe: 'Mitgliedschaft' },
    { name: 'strasse', titel: 'Straße, Nr.', art: 'text', spalte: true, gruppe: 'Anschrift' },
    { name: 'plz', titel: 'PLZ', art: 'text', spalte: true, kartenBreite: 2, gruppe: 'Anschrift' },
    { name: 'ort', titel: 'Ort', art: 'text', vorschlagen: true, inListe: true, breite: 140, kartenBreite: 4, gruppe: 'Anschrift' },
    { name: 'telefon', titel: 'Telefon', art: 'telefon', spalte: true, kartenBreite: 3, gruppe: 'Erreichbarkeit' },
    { name: 'mobil', titel: 'Mobil', art: 'telefon', spalte: true, kartenBreite: 3, gruppe: 'Erreichbarkeit' },
    { name: 'email', titel: 'E-Mail', art: 'email', spalte: true, gruppe: 'Erreichbarkeit' },
    { name: 'zahlart', titel: 'Zahlart', art: 'auswahl', spalte: true, kartenBreite: 3, gruppe: 'Bankverbindung', optionen: [
      { wert: 'lastschrift', titel: 'SEPA-Lastschrift' }, { wert: 'ueberweisung', titel: 'Überweisung' }, { wert: 'bar', titel: 'bar' },
    ] },
    { name: 'kontoinhaber', titel: 'Kontoinhaber:in (leer: das Mitglied)', art: 'text', kartenBreite: 3, gruppe: 'Bankverbindung', wenn: { zahlart: ['lastschrift'] } },
    { name: 'iban', titel: 'IBAN', art: 'text', kartenBreite: 4, gruppe: 'Bankverbindung', wenn: { zahlart: ['lastschrift'] } },
    { name: 'bic', titel: 'BIC (bei deutschen Konten nicht nötig)', art: 'text', kartenBreite: 2, gruppe: 'Bankverbindung', wenn: { zahlart: ['lastschrift'] } },
    { name: 'mandat_ref', titel: 'Mandatsreferenz (leer: die Mitgliedsnummer)', art: 'text', kartenBreite: 3, gruppe: 'Bankverbindung', wenn: { zahlart: ['lastschrift'] } },
    { name: 'mandat_datum', titel: 'Mandat unterschrieben am', art: 'datum', kartenBreite: 3, gruppe: 'Bankverbindung', wenn: { zahlart: ['lastschrift'] } },
    { name: 'foto_ok', titel: 'Fotos dürfen veröffentlicht werden', art: 'ja_nein', gruppe: 'Einwilligungen' },
    { name: 'daten_ok', titel: 'Name darf veröffentlicht werden (Vereinszeitung, Internet)', art: 'ja_nein', gruppe: 'Einwilligungen' },
    { name: 'einwilligung_datum', titel: 'Einwilligung erteilt am', art: 'datum', kartenBreite: 3, gruppe: 'Einwilligungen' },
    { name: 'notiz', titel: 'Notiz', art: 'langtext', gruppe: 'Notiz' },
  ],
};

export const mitglieder: Beipackzettel = {
  id: 'mitglieder',
  handy: 'voll',
  zeichen: 'personen',
  farbe: '#1c7ed6',
  name: 'Mitglieder',
  version: '0.1.0',
  beschreibung: 'Mitglieder mit Status, Abteilungen, Beitragsklasse, SEPA-Mandat und Einwilligungen.',
  braucht: ['verwaltung'],
  objekte: [mitglied, abteilung, beitragsklasse],
  ausdrucke: [{
    id: 'mitglieder.verzeichnis', titel: 'Mitgliederliste', objekt: 'mitglied', verzeichnis: true, format: 'quer',
    dateiname: 'Mitgliederliste {datum}', fuss: '{buero} · Mitgliederliste vom {datum}',
    bloecke: [
      { id: 'kopf', art: 'briefkopf' },
      { id: 'titel', art: 'titel', text: 'Mitgliederliste', unter: '{anzahl} · {filter}' },
      { id: 'liste', art: 'verzeichnis', titel: 'Mitglieder', spalten: ['nr', 'nachname', 'vorname', 'status', 'eintritt', 'strasse', 'plz', 'ort', 'telefon', 'email'] },
    ],
  }, {
    // Aufnahmeantrag wie auf Papier: ausgefüllt aus der Karte – oder leer zum Ausfüllen (Vorlage „leer“); unterschreiben in der Vorschau
    id: 'mitglieder.aufnahme', titel: 'Aufnahmeantrag', objekt: 'mitglied', dateiname: 'Aufnahmeantrag {nachname} {vorname}', fuss: '{buero} · Aufnahmeantrag',
    vorlageTitel: 'ausgefüllt',
    bloecke: [
      { id: 'kopf', art: 'briefkopf' },
      { id: 'titel', art: 'titel', text: 'Aufnahmeantrag' },
      { id: 'antrag', art: 'absatz', text: 'Hiermit beantrage ich die Aufnahme in den {buero.name}. Eine Abschrift der Satzung und der gültigen Beitragsordnung habe ich erhalten und zur Kenntnis genommen.' },
      { id: 'person', art: 'felder', felder: ['nachname', 'vorname', 'geburtsdatum', 'taetigkeit', 'beruf', 'strasse', 'plz', 'ort', 'email', 'telefon', 'mobil'] },
      { id: 'einwilligung', art: 'haken', titel: 'Einwilligungen', felder: ['foto_ok', 'daten_ok'] },
      { id: 'unterschrift', art: 'unterschriften', parteien: ['Antragsteller:in', 'Erziehungsberechtigte (bei Jugendlichen unter 18 Jahren)'] },
    ],
    vorlagen: [{ id: 'leer', titel: 'leer zum Ausfüllen', bloecke: [
      { id: 'kopf_leer', art: 'briefkopf' },
      { id: 'titel_leer', art: 'titel', text: 'Aufnahmeantrag' },
      { id: 'antrag_leer', art: 'absatz', text: 'Hiermit beantrage ich die Aufnahme in den {buero.name}. Eine Abschrift der Satzung und der gültigen Beitragsordnung habe ich erhalten und zur Kenntnis genommen.' },
      { id: 'person_leer', art: 'felder', felder: ['nachname', 'vorname', 'geburtsdatum', 'taetigkeit', 'beruf', 'strasse', 'plz', 'ort', 'email', 'telefon', 'mobil'], linien: ['nachname', 'vorname', 'geburtsdatum', 'taetigkeit', 'beruf', 'strasse', 'plz', 'ort', 'email', 'telefon', 'mobil'] },
      { id: 'einwilligung_leer', art: 'haken', titel: 'Einwilligungen', felder: ['foto_ok', 'daten_ok'] },
      { id: 'unterschrift_leer', art: 'unterschriften', parteien: ['Antragsteller:in', 'Erziehungsberechtigte (bei Jugendlichen unter 18 Jahren)'] },
    ] }],
  }],
  ansichten: [
    { id: 'mitglieder', titel: 'Mitglieder', abschnitt: 'Mitglieder', zeichen: 'personen', objekt: 'mitglied',
      linksFilter: [
        { feld: 'status', titel: 'Mitglieder', art: 'Status', alle: 'Alle' },
        { feld: 'abteilungen', titel: 'Abteilungen', art: 'Abteilung' },
        { feld: 'beitragsklasse', titel: 'Beitragsklassen', art: 'Beitragsklasse' },
      ],
      suchArten: [{ titel: 'Name', felder: ['nachname', 'vorname'] }, { titel: 'Ort', felder: ['ort'] }, { titel: 'Funktion', felder: ['funktion'] }],
      hilfe: 'Alle Mitglieder des Vereins. Links nach Status, Abteilung und Beitragsklasse filtern; rechts die Karte mit allen Angaben, direkt änderbar.\n\nAustritt: Datum „Austritt zum“ setzen und Status „ausgetreten“ – das Mitglied bleibt in der Liste (Nachweis), bekommt aber keine Beiträge mehr.' },
    { id: 'abteilungen', titel: 'Abteilungen', abschnitt: 'Einstellungen', zeichen: 'liste', objekt: 'abteilung' },
    { id: 'klassen', titel: 'Beitragsklassen', abschnitt: 'Einstellungen', zeichen: 'rechnung', objekt: 'beitragsklasse',
      hilfe: 'Was ein Mitglied im Jahr zahlt und in welchem Turnus. Der Beitrag je Zeitraum ist der Jahresbeitrag geteilt durch die Zahl der Zeiträume.' },
  ],
};
