// Modul Pläne und Dateien: der Projektordner auf dem Dateiserver – die Ansicht dazu bringt die Oberfläche mit (ui/dateien.tsx).
import type { Ablagerolle } from '../../kern/ablageordner';
import type { Beipackzettel } from '../../kern/modul';
import type { ObjektModell } from '../../kern/modell';
import { ALLE } from '../../kern/rechte';
import { FORMEN, FORM_TITEL } from '../../kern/skizze';

const SKIZZIEREN = ['vorstand', 'uebungsleitung', 'helfer'];
const rechte = { lesen: ALLE, schreiben: ['vorstand', 'uebungsleitung', 'helfer'], loeschen: ['vorstand', 'uebungsleitung'] };

/** Ein abgelegtes Dokument (PDF, Scan, Foto): Das Original liegt im Ordner des Projekts in der Ablage (Vereinsablage im Volume oder
 *  Dateiserver), in der Datenbank nur das Vorschaubild. Gehört es zu einem Eintrag (Rechnung, Angebot …), steht der als Bezug dabei. */
export const dokument: ObjektModell = {
  name: 'dokument', titel: 'Dokument', titelMehrzahl: 'Dokumente', anzeigeFeld: 'name', projektFeld: 'projekt', rechte,
  felder: [
    { name: 'projekt', titel: 'Projekt', art: 'verweis', ziel: 'projekt' },   // leer: Vereinsdokument im Ordner „Verein“
    { name: 'name', titel: 'Dateiname', art: 'text', pflicht: true, inListe: true, breite: 320, gruppe: 'Dokument' },
    { name: 'art', titel: 'Art', art: 'text', inListe: true, breite: 160, gruppe: 'Dokument' },
    { name: 'eingang', titel: 'Eingang', art: 'datum', inListe: true, breite: 110, gruppe: 'Dokument' },
    { name: 'ort', titel: 'Original liegt', art: 'auswahl', inListe: true, breite: 170, gruppe: 'Ablage', optionen: [{ wert: 'ablage', titel: 'in der Ablage' }, { wert: 'bauportal', titel: 'in Vereino' }] },
    { name: 'pfad', titel: 'Pfad des Originals', art: 'text', gruppe: 'Ablage' },
    { name: 'groesse', titel: 'Größe (Bytes)', art: 'zahl', gruppe: 'Ablage' },
    { name: 'quelle', titel: 'Aus dem Eingangsordner', art: 'text', verborgen: true },
    { name: 'bezug_objekt', titel: 'Gehört zu (Art)', art: 'text', verborgen: true },
    { name: 'bezug', titel: 'Gehört zu', art: 'text', verborgen: true },
  ],
};

/** Ein Strich einer Skizze (E3/E4, 27.11.2026): eigene Ebene über einem Ausdruck oder einer PDF-Datei, je Strich ein Eintrag mit
 *  Absender und Zeit – so gilt Rückgängig je Strich und mehrere skizzieren gleichzeitig über den Abgleich. Maße: kern/skizze.ts. */
export const skizzenstrich: ObjektModell = {
  name: 'skizzenstrich', titel: 'Skizzenstrich', titelMehrzahl: 'Skizzenstriche', anzeigeFeld: 'form', sortierFeld: 'zeit', projektFeld: 'projekt',
  rechte: { lesen: ALLE, schreiben: SKIZZIEREN, loeschen: SKIZZIEREN },
  felder: [
    { name: 'projekt', titel: 'Projekt', art: 'verweis', ziel: 'projekt', pflicht: true },
    { name: 'ziel', titel: 'Skizziert auf', art: 'text', pflicht: true, inListe: true, breite: 240 },
    { name: 'anker', titel: 'Hängt an', art: 'text', pflicht: true },
    { name: 'form', titel: 'Form', art: 'auswahl', inListe: true, breite: 100, optionen: FORMEN.map((f) => ({ wert: f, titel: FORM_TITEL[f] })) },
    { name: 'farbe', titel: 'Farbe', art: 'text' },
    { name: 'punkte', titel: 'Punkte', art: 'langtext', verborgen: true },
    { name: 'text', titel: 'Text', art: 'text' },
    { name: 'bild', titel: 'Unterschrift (Bild)', art: 'text', verborgen: true },
    { name: 'von', titel: 'Von', art: 'verweis', ziel: 'benutzer', inListe: true, breite: 160 },
    { name: 'zeit', titel: 'Zeit', art: 'text', inListe: true, breite: 150 },
  ],
};

// Rollen im Projektordner (Entscheidung 27.11.2026): ab Werk wie im Projektordner A481 des bisherigen Bauportals –
// „{projekt}“ ist die Projektnummer, mit der dort jeder Hauptordner beginnt. Alle Apps nennen diese Rollen.
export const ABLAGEROLLEN: Ablagerolle[] = [
  { id: 'vertraege', titel: 'Verträge und Genehmigungen', ordner: 'Verträge' },
  { id: 'rechnungen', titel: 'Rechnungen und Belege', ordner: 'Belege' },
  { id: 'protokolle', titel: 'Protokolle', ordner: 'Protokolle' },
  { id: 'schriftverkehr', titel: 'Schriftverkehr', ordner: 'Schriftverkehr' },
  { id: 'fotos', titel: 'Fotos', ordner: 'Fotos' },
  { id: 'plaene', titel: 'Pläne und Skizzen', ordner: 'Pläne' },
  { id: 'eingang', titel: 'Sonstiges (Eingang)', ordner: 'Eingang' },
];

/** Was die Verwaltung je Rolle eingestellt hat: eigener Ordner (Platzhalter wie ab Werk), auf Wunsch fest. */
export const ablageregel: ObjektModell = {
  name: 'ablageregel', titel: 'Ablageordner', titelMehrzahl: 'Ablageordner', anzeigeFeld: 'rolle',
  rechte: { lesen: ALLE, schreiben: ['vorstand'], loeschen: ['vorstand'] },
  felder: [
    { name: 'rolle', titel: 'Rolle', art: 'text', pflicht: true, inListe: true, breite: 220 },
    { name: 'ordner', titel: 'Ordner im Projektordner', art: 'text', inListe: true, breite: 360 },
    { name: 'fest', titel: 'fest (nicht nur Vorschlag)', art: 'ja_nein', inListe: true, breite: 90 },
  ],
};
/** Eine andere Wahl beim Ablegen: das Projekt merkt sie sich je Dokumentart (und je Firma/Gewerk) und schlägt sie wieder vor. */
export const ablagewahl: ObjektModell = {
  name: 'ablagewahl', titel: 'Gemerkter Ablageordner', titelMehrzahl: 'Gemerkte Ablageordner', anzeigeFeld: 'ordner', projektFeld: 'projekt', rechte,
  felder: [
    { name: 'projekt', titel: 'Projekt', art: 'verweis', ziel: 'projekt' },   // leer: gemerkt für den Vereinsordner
    { name: 'art', titel: 'Dokumentart', art: 'text', pflicht: true, inListe: true, breite: 160 },
    { name: 'bezug', titel: 'Firma bzw. Gewerk', art: 'text', inListe: true, breite: 160 },
    { name: 'ordner', titel: 'Ordner', art: 'text', pflicht: true, inListe: true, breite: 360 },
  ],
};

// Die Originale bleiben auf dem Dateiserver. Dieses Modul zeigt den Ordner des gewählten Projekts;
// es bringt keine eigenen Objekte mit. Sichtbar ist, was der Benutzer am Projekt sehen darf.
export const dateien: Beipackzettel = {
  id: 'dateien',
  handy: 'ansicht',
  zeichen: 'dateien',
  farbe: '#0c9c8c',
  name: 'Pläne und Dateien',
  version: '0.1.0',
  beschreibung: 'Die Vereinsablage: ohne gewähltes Projekt der Ordner „Verein“ (Satzung, Protokolle, Verträge), sonst der Ordner des Projekts – Dokumente, Belege, Fotos und Pläne ablegen, ansehen und wiederfinden.',
  braucht: ['projekte'],
  objekte: [dokument, ablageregel, ablagewahl, skizzenstrich],
  ablagerollen: ABLAGEROLLEN,
  // Dokumentarten des Vereins: beim Ablegen erkannt (Merkmale im Text) und in den passenden Ordner des Projekts vorgeschlagen
  dokumentarten: [
    { art: 'dokument', titel: 'Sonstiges Dokument', rolle: 'eingang', ansichten: ['dateien', 'alle', 'dokumente'], merkmale: [] },
    { art: 'vertrag', titel: 'Vertrag / Genehmigung', rolle: 'vertraege',
      merkmale: ['vertrag', 'vereinbarung', 'genehmigung', 'erlaubnis', 'bescheid', 'mietvertrag', 'nutzungsvertrag', 'versicherungsschein'] },
    { art: 'beleg', titel: 'Rechnung / Beleg', rolle: 'rechnungen', merkmale: ['rechnung', 'quittung', 'kassenbon', 'beleg', 'rechnungsnummer', 'zahlbar bis', 'ust-id', 'mwst'] },
    { art: 'protokoll', titel: 'Protokoll', rolle: 'protokolle', merkmale: ['protokoll', 'niederschrift', 'tagesordnung', 'top \\d', 'beschluss', 'anwesend', 'versammlung'] },
    { art: 'brief', titel: 'Schriftverkehr', rolle: 'schriftverkehr', merkmale: ['sehr geehrte', 'mit freundlichen grüßen', 'ihr schreiben', 'betreff'] },
    { art: 'skizze', titel: 'Plan / Skizze', rolle: 'plaene', merkmale: ['skizze', 'lageplan', 'grundriss', 'streckenplan', 'maßstab'] },
  ],
  ansichten: [
    { id: 'dateien', titel: 'Ordner', abschnitt: 'Dateien', zeichen: 'dateien', brauchtProjekt: true },
    { id: 'alle', titel: 'Alle Dateien', abschnitt: 'Dateien', zeichen: 'liste', brauchtProjekt: true,
      hilfe: 'Alle Dateien des Projektordners mit allen Unterordnern – links filtern nach Art, Zeitraum und Ordner – mehrere Werte verknüpfen (ODER, UND), ein Klick auf einen Filter im Kasten schließt ihn aus (NICHT); oben suchen (Name oder Ordner) oder beim Tippen einen Filter vorschlagen lassen. Neueste zuerst. Ein Klick zeigt rechts die Datei, ein Doppelklick öffnet sie.' },
    { id: 'eingang', titel: 'Eingang (Scans)', abschnitt: 'Dateien', zeichen: 'datei_hoch',
      hilfe: 'Der Eingangsordner auf dem Dateiserver (Verwaltung → Ablage), z. B. Scans vom Kopierer: je Datei „Ablegen“ – erkannt wird wie beim Hineinziehen; danach wandert der Scan in den Unterordner „verarbeitet“.' },
    { id: 'dokumente', titel: 'Abgelegte Dokumente', abschnitt: 'Dateien', zeichen: 'datei_hoch', objekt: 'dokument', baum: ['art'], brauchtProjekt: true,
      hilfe: 'Alles, was ins Fenster gezogen oder aus dem Eingangsordner übernommen wurde – mit Vorschau und Original.' },
  ],
};
