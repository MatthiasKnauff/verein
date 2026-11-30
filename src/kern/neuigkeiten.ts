// Was ist neu (wie im bisherigen Bauportal, Wunsch 28.11.2026: „bei jedem Push sofort“): je Push ein paar Einträge – was dazukam,
// wo man es findet (App und Ansicht, „Zeigen ›“) und worauf man schauen soll. Jede:r sieht Neues einmal (gemerkt am eigenen Konto,
// also auf allen Geräten); wer zum ersten Mal kommt, bekommt nur, was höchstens 14 Tage alt ist.
// Wird mit jedem Push nachgeführt – neueste zuerst. stand: Kurzkennung des Commits (leer, solange er noch nicht gepusht ist).

export interface Neuigkeit {
  id: string;          // eindeutig, bleibt (z. B. „2026-11-28-bt-fotos“)
  zeit: string;        // JJJJ-MM-TTTHH:MM – wann es auf den Testserver kam
  stand?: string;      // Commit, mit dem es kam
  app?: string;        // Modul (leer: gilt überall)
  ansicht?: string;    // Ansicht im Modul, zu der „Zeigen ›“ springt
  ziel?: string;       // Stelle, auf die der Rundgang den Scheinwerfer richtet (CSS-Auswahl) – ohne: Karte in der Mitte
  titel: string;
  text: string;        // was es ist und worauf man schauen soll
}

export const NEUIGKEITEN: Neuigkeit[] = [
  { id: '2026-11-30-vereinsordner', zeit: '2026-11-30T21:00', app: 'dateien', titel: 'Vereino und der Ordner „Verein“',
    text: 'Die Software heißt jetzt Vereino. Dokumente, die zu keinem Projekt gehören (Satzung, Protokolle, Verträge), liegen im Ordner „Verein“: In den Dateien ohne gewähltes Projekt erscheint er von selbst, beim Ablegen eines Dokuments „Verein (ohne Projekt)“ wählen. Ausdrucke ohne Projekt – etwa der Aufnahmeantrag – legt „In der Ablage ablegen“ ebenfalls dorthin.' },
  { id: '2026-11-30-vereinsablage', zeit: '2026-11-30T20:00', app: 'dateien', titel: 'Vereinsablage ohne Dateiserver',
    text: 'Dokumente liegen jetzt in der eigenen Ablage der Vereinssoftware – kein Dateiserver nötig. Jedes neue Projekt bzw. jede Veranstaltung bekommt den Ordner „Projekte/<Nummer Name>“ von selbst. Wer doch einen Dateiserver hat, trägt ihn unter Verwaltung → Ablage ein.' },
  { id: '2026-11-30-frist-mandat', zeit: '2026-11-30T19:00', app: 'beitraege', ansicht: 'leistungen', titel: 'Bestellfrist mit Erinnerung, Aufnahmeantrag mit Lastschriftmandat',
    text: 'Bei einer Zusatzleistung (z. B. Startpass) die nächste Bestellfrist beim Verband eintragen: 14 Tage vorher kommt eine Erinnerung mit allen Mitgliedern, die sie bestellt haben. Der Aufnahmeantrag (jetzt unter den Ausdrucken des Mitglieds bei den Beiträgen) enthält die bestellten Zusatzleistungen und das SEPA-Lastschriftmandat. Datumsangaben aus den Vereinsdaten erscheinen im Ausdruck als TT.MM.JJJJ.' },
  { id: '2026-11-30-beitragsordnung', zeit: '2026-11-30T01:00', app: 'beitraege', ansicht: 'offen', titel: 'Beitragsordnung: Bonuspunkte, anteiliger Beitrag, Aufnahmegebühr',
    text: 'Die Sollstellung rechnet jetzt nach der Beitragsordnung: im Eintrittsjahr anteilig ab dem Eintrittsmonat (je Beitragsklasse einstellbar), Aufnahmegebühr im Eintrittsjahr, Bonusbeitrag für bestellte Zusatzleistungen abzüglich der Bonuspunkte aus dem Vorjahr. Fällig darf jetzt auch der 31. sein. Wer älter wird, als die Klasse vorsieht, steht als Hinweis im Fenster der Sollstellung.' },
  { id: '2026-11-30-wettkaempfe', zeit: '2026-11-30T01:00', app: 'wettkaempfe', ansicht: 'wettkaempfe', titel: 'Neu: Wettkämpfe und Startmeldungen',
    text: 'Mitglieder in der Karte eines Wettkampfs melden – der Anteil, den der Verein am Startgeld übernimmt, kommt aus der Beitragsklasse. „Angetreten“ schreibt Bonuspunkte gut (wenn der Wettkampf eine Leistung nennt), „nicht angetreten“ macht aus dem Vereinsanteil eine Forderung bei den Beiträgen.' },
  { id: '2026-11-30-aufnahmeantrag', zeit: '2026-11-30T01:00', app: 'mitglieder', ansicht: 'mitglieder', titel: 'Aufnahmeantrag zum Drucken und Unterschreiben',
    text: 'In der Karte eines Mitglieds unten „Drucken / PDF – Aufnahmeantrag“: ausgefüllt oder als leeres Formular (Vorlage wählen). Unterschreiben geht in der Vorschau am Handy oder Tablet. Dazu neue Felder: Schule/Ausbildung/Beruf, Erziehungsberechtigte, Satzung erhalten, bestellte Zusatzleistungen.' },
  { id: '2026-11-29-start', zeit: '2026-11-29T23:30', app: 'mitglieder', ansicht: 'mitglieder', titel: 'Die Vereinsverwaltung ist da',
    text: 'Erster Stand: Mitglieder mit Abteilungen und Beitragsklassen, Beiträge mit Sollstellung, Zahlungserinnerung und SEPA-Lastschrift, die Kasse mit Konten, Buchungen nach Sphären, Kassenbericht und Zuwendungsbestätigung. Dazu Adressen und Projekte & Veranstaltungen.' },
];

/** Was für diese Person neu ist: nach dem, was sie zuletzt gesehen hat; beim ersten Mal nur die letzten 14 Tage. */
export function neuFuer(liste: Neuigkeit[], gesehen: string, jetzt = new Date()): Neuigkeit[] {
  const grenze = gesehen || new Date(jetzt.getTime() - 14 * 86400000).toISOString().slice(0, 16);
  return liste.filter((n) => n.zeit > grenze);
}
export const neuesteZeit = (liste: Neuigkeit[]) => liste.reduce((m, n) => (n.zeit > m ? n.zeit : m), '');
