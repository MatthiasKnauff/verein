// Sollstellung: aus Mitgliedern, Beitragsklassen und Bonuspunkten die Beiträge eines Jahres.
// Je Mitglied und Zeitraum ein Basisbeitrag (im Eintrittsjahr wahlweise anteilig ab dem Eintrittsmonat), im Eintrittsjahr die
// Aufnahmegebühr, je Jahr der Bonusbeitrag (Zusatzleistungen in Punkten, verrechnet mit den Gutschriften des Vorjahres).
// Rein gerechnet (Browser und Tests): was es schon gibt (gleiche Kennung), wird nicht noch einmal angelegt.
import type { Werte } from '../../kern/modell';
import { STATUS_ZAHLT } from '../mitglieder/beipackzettel';

export interface Eintrag { id: string; werte: Werte }
export interface Zeitraum { name: string; anfang: string; ende: string; faellig: string; monate: number }

const ZAHL: Record<string, number> = { jaehrlich: 1, halbjaehrlich: 2, vierteljaehrlich: 4, monatlich: 12 };
const zwei = (n: number) => String(n).padStart(2, '0');
const letzter = (jahr: number, monat: number) => new Date(Date.UTC(jahr, monat, 0)).getUTCDate();
const cent = (n: number) => Math.round(n * 100) / 100;

/** Die Zeiträume eines Jahres für einen Turnus – fällig am Tag (1–31) im ersten Monat des Zeitraums, höchstens am Monatsletzten. */
export function zeitraeume(jahr: number, turnus: string, tag = 15): Zeitraum[] {
  const n = ZAHL[turnus] ?? 1, monate = 12 / n, t = Math.max(1, Math.round(tag));
  return Array.from({ length: n }, (_, i) => {
    const von = i * monate + 1, bis = von + monate - 1;
    const name = n === 1 ? String(jahr) : n === 2 ? `${jahr} H${i + 1}` : n === 4 ? `${jahr} Q${i + 1}` : `${jahr}-${zwei(von)}`;
    return { name, anfang: `${jahr}-${zwei(von)}-01`, ende: `${jahr}-${zwei(bis)}-${zwei(letzter(jahr, bis))}`, faellig: `${jahr}-${zwei(von)}-${zwei(Math.min(t, letzter(jahr, von)))}`, monate };
  });
}

/** Betrag je Zeitraum in Cent genau: der Rest der Teilung kommt auf den ersten Zeitraum, damit die Summe den Jahresbeitrag ergibt. */
export function teilbetraege(jahresbeitrag: number, anzahl: number): number[] {
  const c = Math.round(jahresbeitrag * 100), je = Math.floor(c / anzahl);
  return Array.from({ length: anzahl }, (_, i) => (je + (i === 0 ? c - je * anzahl : 0)) / 100);
}

export const kennungVon = (mitglied: string, zeitraum: string) => `${mitglied}|${zeitraum}`;
const monatVon = (iso: unknown) => (iso ? Number(String(iso).slice(5, 7)) : 0);
const jahrVon = (iso: unknown) => (iso ? Number(String(iso).slice(0, 4)) : 0);

/** Ist das Mitglied im Zeitraum beitragspflichtig? Status zahlt, eingetreten vor dem Ende, nicht ausgetreten vor dem Anfang. */
export function zahltIm(m: Werte, z: Zeitraum): boolean {
  if (!STATUS_ZAHLT.includes(String(m.status ?? ''))) return false;
  if (m.eintritt && String(m.eintritt) > z.ende) return false;
  if (m.austritt && String(m.austritt) < z.anfang) return false;
  return true;
}

/** Monate des Zeitraums ab dem Eintrittsmonat (Eintritt im Zeitraum) – sonst alle. */
export function monateAb(m: Werte, z: Zeitraum): number {
  const ein = String(m.eintritt ?? '');
  if (!ein || ein < z.anfang) return z.monate;
  return Math.max(0, monatVon(z.ende) - monatVon(ein) + 1);
}

/** Bonus eines Jahres in Punkten: Zusatzleistungen des Mitglieds (höchstens der Höchstwert) abzüglich der Gutschriften
 *  aus dem Vorjahr (je Leistung höchstens ihr Jahreshöchstwert) – nie unter null. */
export function bonusPunkte(m: Eintrag, jahr: number, leistungen: Eintrag[], punkte: Eintrag[], hoechst: number): { kosten: number; gutschrift: number; bonus: number } {
  const L = new Map(leistungen.map((l) => [l.id, l.werte]));
  const kosten = String(m.werte.zusatzleistungen ?? '').split(',').filter(Boolean)
    .reduce((s, id) => s + (L.get(id)?.art === 'kosten' ? Number(L.get(id)!.punkte ?? 0) : 0), 0);
  const je = new Map<string, number>();
  for (const p of punkte) if (p.werte.mitglied === m.id && Number(p.werte.jahr) === jahr - 1) {
    const l = L.get(String(p.werte.leistung)); if (!l || l.art !== 'gutschrift') continue;
    je.set(String(p.werte.leistung), (je.get(String(p.werte.leistung)) ?? 0) + Number(l.punkte ?? 0) * Number(p.werte.anzahl ?? 1));
  }
  const gutschrift = [...je].reduce((s, [id, n]) => s + Math.min(n, Number(L.get(id)!.max_jahr) > 0 ? Number(L.get(id)!.max_jahr) : n), 0);
  const k = hoechst > 0 ? Math.min(kosten, hoechst) : kosten;
  return { kosten: k, gutschrift: Math.min(gutschrift, k), bonus: Math.max(0, k - gutschrift) };
}

export interface Bonusregel { punktwert: number; hoechst: number }
export interface Bonusdaten { leistungen: Eintrag[]; punkte: Eintrag[]; regel: Bonusregel }

/** Werte der neuen Beiträge eines Jahres (ohne die, die es schon gibt). */
export function sollstellung(jahr: number, mitglieder: Eintrag[], klassen: Eintrag[], vorhanden: Eintrag[],
  bonus: Bonusdaten = { leistungen: [], punkte: [], regel: { punktwert: 0, hoechst: 0 } }): Werte[] {
  const da = new Set(vorhanden.map((b) => String(b.werte.kennung ?? '')));
  const klasse = new Map(klassen.map((k) => [k.id, k.werte]));
  const neu: Werte[] = [];
  const posten = (m: Eintrag, art: string, zeitraum: string, betrag: number, faellig: string, kennung: string) => {
    if (da.has(kennung) || !(betrag > 0)) return;
    neu.push({ mitglied: m.id, jahr: String(jahr), art, zeitraum, betrag: cent(betrag), faellig, stand: 'offen', zahlart: String(m.werte.zahlart || 'lastschrift'), kennung });
  };
  for (const m of mitglieder) {
    const k = klasse.get(String(m.werte.beitragsklasse ?? ''));
    const zr = zeitraeume(jahr, String(k?.turnus || 'jaehrlich'), Number(k?.faellig_tag || 15));
    const ganzesJahr: Zeitraum = { name: String(jahr), anfang: `${jahr}-01-01`, ende: `${jahr}-12-31`, faellig: zr[0]!.faellig, monate: 12 };
    if (!zahltIm(m.werte, ganzesJahr)) continue;
    // Basisbeitrag je Zeitraum – im Eintrittsjahr wahlweise anteilig ab dem Eintrittsmonat (Stellschraube der Klasse)
    if (k && Number(k.jahresbeitrag) > 0) {
      const betraege = teilbetraege(Number(k.jahresbeitrag), zr.length);
      zr.forEach((z, i) => {
        if (!zahltIm(m.werte, z)) return;
        const anteil = k.anteilig === true ? monateAb(m.werte, z) / z.monate : 1;
        posten(m, 'basis', z.name, betraege[i]! * anteil, z.faellig, kennungVon(m.id, z.name));
      });
    }
    // Aufnahmegebühr im Eintrittsjahr
    if (k && Number(k.aufnahme) > 0 && jahrVon(m.werte.eintritt) === jahr) posten(m, 'aufnahme', `${jahr} Aufnahme`, Number(k.aufnahme), zr[0]!.faellig, kennungVon(m.id, 'aufnahme'));
    // Bonusbeitrag: immer ganz (auch im Eintrittsjahr), zusammen mit dem Beitrag fällig
    if (bonus.regel.punktwert > 0) {
      const b = bonusPunkte(m, jahr, bonus.leistungen, bonus.punkte, bonus.regel.hoechst);
      posten(m, 'bonus', `${jahr} Bonus`, b.bonus * bonus.regel.punktwert, zr[0]!.faellig, kennungVon(m.id, `${jahr} Bonus`));
    }
  }
  return neu;
}

/** Alter am Stichtag (volle Jahre). */
export function alterAm(geburt: unknown, stichtag: string): number | null {
  const g = String(geburt ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(g)) return null;
  return Number(stichtag.slice(0, 4)) - Number(g.slice(0, 4)) - (stichtag.slice(5) < g.slice(5) ? 1 : 0);
}

/** Mitglieder, die im Jahr älter werden, als ihre Beitragsklasse erlaubt (Feld „bis_alter“) – Hinweis, die Klasse zu prüfen. */
export function klasseZuPruefen(jahr: number, mitglieder: Eintrag[], klassen: Eintrag[]): { mitglied: Eintrag; alter: number; klasse: string }[] {
  const klasse = new Map(klassen.map((k) => [k.id, k.werte]));
  return mitglieder.flatMap((m) => {
    const k = klasse.get(String(m.werte.beitragsklasse ?? ''));
    const a = alterAm(m.werte.geburtsdatum, `${jahr}-12-31`);
    return k && Number(k.bis_alter) > 0 && a != null && a > Number(k.bis_alter) && STATUS_ZAHLT.includes(String(m.werte.status ?? '')) ? [{ mitglied: m, alter: a, klasse: String(k.name ?? '') }] : [];
  });
}
