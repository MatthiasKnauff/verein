// Modul Wettkämpfe: Läufe, Triathlons, Ligawettkämpfe – Startmeldungen über die Geschäftsstelle, Startgeld mit dem Anteil, den
// der Verein übernimmt (je Beitragsklasse bis zu einem Betrag je Start), Nichtantritt ohne triftigen Grund wird zur Forderung,
// ein Start kann Bonuspunkte bringen (Leistung aus dem Bonus-Katalog der Beiträge).
import type { Beipackzettel } from '../../kern/modul';
import type { ObjektModell, Werte } from '../../kern/modell';
import { MITGLIEDER_LESEN, MITGLIEDER_SCHREIBEN } from '../mitglieder/beipackzettel';

const MELDEN = [...MITGLIEDER_SCHREIBEN, 'uebungsleitung'];

export const wettkampf: ObjektModell = {
  name: 'wettkampf', titel: 'Wettkampf', titelMehrzahl: 'Wettkämpfe', anzeigeFeld: 'name', sortierFeld: 'datum',
  rechte: { lesen: MITGLIEDER_LESEN, schreiben: MELDEN, loeschen: MITGLIEDER_SCHREIBEN },
  felder: [
    { name: 'name', titel: 'Wettkampf', art: 'text', pflicht: true, inListe: true, breite: 260 },
    { name: 'datum', titel: 'Datum', art: 'datum', pflicht: true, inListe: true, breite: 110, kartenBreite: 3 },
    { name: 'art', titel: 'Art', art: 'auswahl', eigeneWerte: true, inListe: true, breite: 130, kartenBreite: 3, optionen: [
      { wert: 'lauf', titel: 'Lauf' }, { wert: 'triathlon', titel: 'Triathlon' }, { wert: 'liga', titel: 'Ligawettkampf' }, { wert: 'sonst', titel: 'sonstiges' }] },
    { name: 'ort', titel: 'Ort', art: 'text', vorschlagen: true, inListe: true, breite: 140, kartenBreite: 3 },
    { name: 'meldeschluss', titel: 'Meldeschluss', art: 'datum', inListe: true, breite: 110, kartenBreite: 3 },
    { name: 'startgeld', titel: 'Startgeld je Start in €', art: 'zahl', spalte: true, kartenBreite: 3 },
    { name: 'leistung', titel: 'Bonuspunkte je Start (Mitarbeit aus dem Bonus-Katalog)', art: 'verweis', ziel: 'leistung', spalte: true, kartenBreite: 3 },
    { name: 'notiz', titel: 'Notiz (Ausschreibung, Strecke, Kleidung …)', art: 'langtext' },
  ],
};

export const startmeldung: ObjektModell = {
  name: 'startmeldung', titel: 'Startmeldung', titelMehrzahl: 'Startmeldungen', anzeigeFeld: 'mitglied', sortierFeld: 'wettkampf',
  rechte: { lesen: MITGLIEDER_LESEN, schreiben: MELDEN, loeschen: MELDEN },
  felder: [
    { name: 'wettkampf', titel: 'Wettkampf', art: 'verweis', ziel: 'wettkampf', pflicht: true, inListe: true, breite: 240 },
    { name: 'mitglied', titel: 'Mitglied', art: 'verweis', ziel: 'mitglied', pflicht: true, inListe: true, breite: 200 },
    { name: 'startgeld', titel: 'Startgeld in €', art: 'zahl', inListe: true, breite: 100, kartenBreite: 3 },
    { name: 'vereinsanteil', titel: 'davon übernimmt der Verein €', art: 'zahl', inListe: true, breite: 110, kartenBreite: 3 },
    { name: 'stand', titel: 'Stand', art: 'auswahl', inListe: true, breite: 130, kartenBreite: 3, optionen: [
      { wert: 'gemeldet', titel: 'gemeldet' }, { wert: 'angetreten', titel: 'angetreten' }, { wert: 'nicht_angetreten', titel: 'nicht angetreten' }, { wert: 'abgemeldet', titel: 'rechtzeitig abgemeldet' }] },
    { name: 'triftig', titel: 'Triftiger Grund für den Nichtantritt', art: 'ja_nein', kartenBreite: 3, wenn: { stand: ['nicht_angetreten'] } },
    { name: 'grund', titel: 'Grund', art: 'text', wenn: { stand: ['nicht_angetreten'] } },
    { name: 'ergebnis', titel: 'Ergebnis (Zeit, Platz)', art: 'text', spalte: true, wenn: { stand: ['angetreten'] } },
    { name: 'notiz', titel: 'Notiz', art: 'text' },
  ],
};

/** Was der Verein vom Startgeld übernimmt: höchstens der Betrag der Beitragsklasse je Start (leer oder 0: nichts). */
export function vereinsanteil(startgeld: number, klasse: Werte | undefined): number {
  const max = Number(klasse?.startgeld_max ?? 0);
  return max > 0 ? Math.round(Math.min(startgeld, max) * 100) / 100 : 0;
}

export const wettkaempfe: Beipackzettel = {
  id: 'wettkaempfe',
  handy: 'voll',
  zeichen: 'meilenstein',
  farbe: '#7048e8',
  name: 'Wettkämpfe',
  version: '0.1.0',
  beschreibung: 'Wettkämpfe und Startmeldungen, Startgeld mit Vereinsanteil, Nichtantritt, Bonuspunkte je Start.',
  braucht: ['mitglieder', 'beitraege'],
  objekte: [wettkampf, startmeldung],
  ergaenzt: [{ objekt: 'beitragsklasse', felder: [
    { name: 'startgeld_max', titel: 'Verein übernimmt Startgeld bis € je Start', art: 'zahl', kartenBreite: 3 },
  ] }],
  ansichten: [
    { id: 'wettkaempfe', titel: 'Wettkämpfe', abschnitt: 'Wettkämpfe', zeichen: 'meilenstein', objekt: 'wettkampf', baum: ['art'],
      hilfe: 'Alle Wettkämpfe mit Datum und Meldeschluss. In der Karte Mitglieder melden – das Startgeld und der Anteil, den der Verein übernimmt (je Beitragsklasse), stehen dann gleich daneben. Nach dem Wettkampf je Meldung „angetreten“ oder „nicht angetreten“.' },
    { id: 'meldungen', titel: 'Startmeldungen', abschnitt: 'Wettkämpfe', zeichen: 'liste', objekt: 'startmeldung', baum: ['stand'] },
  ],
};
