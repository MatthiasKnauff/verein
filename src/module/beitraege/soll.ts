// Sollstellung: aus Mitgliedern und Beitragsklassen die Beiträge eines Jahres – je Mitglied und Zeitraum einer.
// Rein gerechnet (Browser und Tests): was es schon gibt (gleiche Kennung „Mitglied|Zeitraum“), wird nicht noch einmal angelegt.
import type { Werte } from '../../kern/modell';
import { STATUS_ZAHLT } from '../mitglieder/beipackzettel';

export interface Eintrag { id: string; werte: Werte }
export interface Zeitraum { name: string; anfang: string; ende: string; faellig: string }

const ZAHL: Record<string, number> = { jaehrlich: 1, halbjaehrlich: 2, vierteljaehrlich: 4, monatlich: 12 };
const zwei = (n: number) => String(n).padStart(2, '0');
const letzter = (jahr: number, monat: number) => new Date(Date.UTC(jahr, monat, 0)).getUTCDate();

/** Die Zeiträume eines Jahres für einen Turnus – Name, Anfang, Ende und Fälligkeit (Tag 1–28 im ersten Monat des Zeitraums). */
export function zeitraeume(jahr: number, turnus: string, tag = 15): Zeitraum[] {
  const n = ZAHL[turnus] ?? 1, monate = 12 / n, t = Math.min(28, Math.max(1, Math.round(tag)));
  return Array.from({ length: n }, (_, i) => {
    const von = i * monate + 1, bis = von + monate - 1;
    const name = n === 1 ? String(jahr) : n === 2 ? `${jahr} H${i + 1}` : n === 4 ? `${jahr} Q${i + 1}` : `${jahr}-${zwei(von)}`;
    return { name, anfang: `${jahr}-${zwei(von)}-01`, ende: `${jahr}-${zwei(bis)}-${zwei(letzter(jahr, bis))}`, faellig: `${jahr}-${zwei(von)}-${zwei(t)}` };
  });
}

/** Betrag je Zeitraum in Cent genau: der Rest der Teilung kommt auf den ersten Zeitraum, damit die Summe den Jahresbeitrag ergibt. */
export function teilbetraege(jahresbeitrag: number, anzahl: number): number[] {
  const cent = Math.round(jahresbeitrag * 100), je = Math.floor(cent / anzahl);
  return Array.from({ length: anzahl }, (_, i) => (je + (i === 0 ? cent - je * anzahl : 0)) / 100);
}

export const kennungVon = (mitglied: string, zeitraum: string) => `${mitglied}|${zeitraum}`;

/** Ist das Mitglied im Zeitraum beitragspflichtig? Status zahlt, eingetreten vor dem Ende, nicht ausgetreten vor dem Anfang. */
export function zahltIm(m: Werte, z: Zeitraum): boolean {
  if (!STATUS_ZAHLT.includes(String(m.status ?? ''))) return false;
  if (!m.beitragsklasse) return false;
  if (m.eintritt && String(m.eintritt) > z.ende) return false;
  if (m.austritt && String(m.austritt) < z.anfang) return false;
  return true;
}

/** Werte der neuen Beiträge eines Jahres (ohne die, die es schon gibt). */
export function sollstellung(jahr: number, mitglieder: Eintrag[], klassen: Eintrag[], vorhanden: Eintrag[]): Werte[] {
  const da = new Set(vorhanden.map((b) => String(b.werte.kennung ?? '')));
  const klasse = new Map(klassen.map((k) => [k.id, k.werte]));
  const neu: Werte[] = [];
  for (const m of mitglieder) {
    const k = klasse.get(String(m.werte.beitragsklasse ?? ''));
    if (!k || !(Number(k.jahresbeitrag) > 0)) continue;
    const zr = zeitraeume(jahr, String(k.turnus || 'jaehrlich'), Number(k.faellig_tag || 15));
    const betraege = teilbetraege(Number(k.jahresbeitrag), zr.length);
    zr.forEach((z, i) => {
      const kennung = kennungVon(m.id, z.name);
      if (da.has(kennung) || !zahltIm(m.werte, z)) return;
      neu.push({ mitglied: m.id, jahr: String(jahr), zeitraum: z.name, betrag: betraege[i]!, faellig: z.faellig, stand: 'offen', zahlart: String(m.werte.zahlart || 'lastschrift'), kennung });
    });
  }
  return neu;
}
