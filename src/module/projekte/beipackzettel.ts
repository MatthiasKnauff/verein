// Modul Projekte: Projekte, ihre Mitglieder (wer sieht was), Beteiligte aus den Adressen und die Versionen aller Module.
import type { Beipackzettel } from '../../kern/modul';
import type { ObjektModell } from '../../kern/modell';
import { ALLE } from '../../kern/rechte';

export const projekt: ObjektModell = {
  name: 'projekt',
  titel: 'Projekt',
  titelMehrzahl: 'Projekte & Veranstaltungen',
  anzeigeFeld: 'name',
  projektFeld: 'id',
  // Anlegen können nur Rollen, die alle Projekte sehen. Ändern: wer schreiben darf UND Mitglied ist.
  rechte: { lesen: ALLE, schreiben: ['vorstand', 'uebungsleitung'], loeschen: ['vorstand'] },
  eingeklappt: ['Ort', 'Ablage'],
  felder: [
    { name: 'name', titel: 'Name (z. B. Sommerfest 2027, Jugendturnier)', art: 'text', pflicht: true, inListe: true, breite: 280, gruppe: 'Projekt' },
    { name: 'nummer', titel: 'Nummer', art: 'text', inListe: true, breite: 110, kartenBreite: 3, gruppe: 'Projekt' },
    { name: 'status', titel: 'Status', art: 'auswahl', inListe: true, breite: 120, kartenBreite: 3, gruppe: 'Projekt', optionen: [
      { wert: 'aktiv', titel: 'Aktiv' }, { wert: 'ruht', titel: 'Ruht' }, { wert: 'archiviert', titel: 'Archiviert' },
    ] },
    { name: 'art', titel: 'Art', art: 'auswahl', eigeneWerte: true, inListe: true, breite: 140, kartenBreite: 3, gruppe: 'Projekt', optionen: [
      { wert: 'veranstaltung', titel: 'Veranstaltung' }, { wert: 'turnier', titel: 'Turnier / Wettkampf' }, { wert: 'fahrt', titel: 'Fahrt / Freizeit' },
      { wert: 'bau', titel: 'Bau / Anschaffung' }, { wert: 'projekt', titel: 'sonstiges Projekt' },
    ] },
    { name: 'verantwortlich', titel: 'Verantwortlich', art: 'verweis', ziel: 'mitglied', inListe: true, breite: 180, kartenBreite: 3, gruppe: 'Projekt' },
    { name: 'beginn', titel: 'Beginn', art: 'datum', inListe: true, breite: 110, kartenBreite: 3, gruppe: 'Projekt' },
    { name: 'ende', titel: 'Ende', art: 'datum', spalte: true, kartenBreite: 3, gruppe: 'Projekt' },
    { name: 'budget', titel: 'Budget in €', art: 'zahl', spalte: true, kartenBreite: 3, gruppe: 'Projekt' },
    { name: 'beschreibung', titel: 'Beschreibung', art: 'langtext', gruppe: 'Projekt' },
    { name: 'strasse', spalte: true, titel: 'Straße und Hausnummer', art: 'text', gruppe: 'Ort' },
    { name: 'plz', spalte: true, titel: 'PLZ', art: 'text', kartenBreite: 2, gruppe: 'Ort' },
    { name: 'ort', titel: 'Ort', art: 'text', spalte: true, kartenBreite: 4, gruppe: 'Ort' },
    { name: 'ordner', titel: 'Ordner auf dem Dateiserver', art: 'text', gruppe: 'Ablage' },
    { name: 'notiz', titel: 'Notiz', art: 'langtext', gruppe: 'Notiz' },
    { name: 'kennung', titel: 'Kennung aus der Übernahme', art: 'text', verborgen: true },
  ],
};

// Favoriten und „Zuletzt benutzt“ der Projektwahl – je Benutzer, nur für ihn sichtbar
export const projektMerker: ObjektModell = {
  name: 'projekt_merker',
  titel: 'Projekt-Merker',
  titelMehrzahl: 'Projekt-Merker',
  anzeigeFeld: 'projekt',
  projektFeld: 'projekt',
  eigenFeld: 'benutzer',
  rechte: { lesen: ALLE, schreiben: ALLE, loeschen: ALLE },
  felder: [
    { name: 'projekt', titel: 'Projekt', art: 'verweis', ziel: 'projekt', pflicht: true },
    { name: 'benutzer', titel: 'Benutzer', art: 'verweis', ziel: 'benutzer', pflicht: true },
    { name: 'favorit', titel: 'Favorit', art: 'ja_nein' },
    { name: 'zuletzt', titel: 'Zuletzt benutzt', art: 'text' },   // Zeitpunkt (ISO) – sortiert richtig
  ],
};

export const projektMitglied: ObjektModell = {
  name: 'projekt_mitglied',
  titel: 'Projektmitglied',
  titelMehrzahl: 'Projektmitglieder',
  anzeigeFeld: 'benutzer',
  projektFeld: 'projekt',
  rechte: { lesen: ALLE, schreiben: ['vorstand'], loeschen: ['vorstand'] },
  felder: [
    { name: 'projekt', titel: 'Projekt', art: 'verweis', ziel: 'projekt', pflicht: true },
    { name: 'benutzer', titel: 'Benutzer', art: 'verweis', ziel: 'benutzer', pflicht: true },
  ],
};

export const projektKontakt: ObjektModell = {
  name: 'projekt_kontakt',
  titel: 'Beteiligte:r',
  titelMehrzahl: 'Projektbeteiligte',
  anzeigeFeld: 'kontakt',
  projektFeld: 'projekt',
  rechte: { lesen: ALLE, schreiben: ['vorstand', 'uebungsleitung'], loeschen: ['vorstand', 'uebungsleitung'] },
  felder: [
    { name: 'projekt', titel: 'Projekt', art: 'verweis', ziel: 'projekt', pflicht: true },
    { name: 'kontakt', titel: 'Kontakt', art: 'verweis', ziel: 'kontakt', pflicht: true },
    { name: 'aufgabe', spalte: true, titel: 'Aufgabe im Projekt (z. B. das Gewerk)', art: 'text' },
    { name: 'vergabe', spalte: true, titel: 'Vergabe', art: 'auswahl', optionen: [
      { wert: '', titel: '–' }, { wert: 'offen', titel: 'offen' }, { wert: 'angefragt', titel: 'angefragt' }, { wert: 'angebot', titel: 'Angebot liegt vor' },
      { wert: 'beauftragt', titel: 'beauftragt' }, { wert: 'abgeschlossen', titel: 'abgeschlossen' },
    ] },
    { name: 'notiz', titel: 'Notiz', art: 'text' },
  ],
};

// Versionen: benannte, unabhängig bearbeitbare Stände je Projekt und Bereich (z. B. Bauzeitenplan „Startversion“).
// Genau eine Version je Projekt und Bereich ist gültig – darauf zeigen später die Verknüpfungen.
export const version: ObjektModell = {
  name: 'version',
  titel: 'Version',
  titelMehrzahl: 'Versionen',
  anzeigeFeld: 'name',
  projektFeld: 'projekt',
  rechte: { lesen: ALLE, schreiben: ['vorstand', 'uebungsleitung'], loeschen: ['vorstand', 'uebungsleitung'] },
  felder: [
    { name: 'projekt', titel: 'Projekt', art: 'verweis', ziel: 'projekt', pflicht: true },
    { name: 'bereich', titel: 'Bereich', art: 'text', pflicht: true },
    { name: 'name', titel: 'Name der Version', art: 'text', pflicht: true },
    { name: 'gueltig', titel: 'Gültige Version', art: 'ja_nein' },
    { name: 'notiz', titel: 'Notiz', art: 'langtext' },
    { name: 'kennung', titel: 'Kennung aus der Übernahme', art: 'text', verborgen: true },
    { name: 'netz', titel: '3D-Ansicht gerechnet', art: 'text', verborgen: true },   // Stand des 3D-Netzes (Zeit) – setzt der Server, offene 3D-Ansichten laden dann neu
  ],
};

export const projekte: Beipackzettel = {
  id: 'projekte',
  zeichen: 'projekte',
  farbe: '#9a9c9e',
  name: 'Projekte & Veranstaltungen',
  version: '0.1.0',
  beschreibung: 'Projekte und Veranstaltungen des Vereins und wer daran mitarbeitet.',
  braucht: ['verwaltung', 'adressen'],
  objekte: [projekt, projektMitglied, projektKontakt, projektMerker, version],
  ansichten: [],   // Projekte stehen wie im bisherigen Bauportal in der Verwaltung (Büro → Projekte), gewählt wird oben in der Kopfleiste
};
