// Kasse rechnen: Salden je Konto, Summen je Sphäre und Kategorie, Grenzen der Kleinunternehmerregelung, Betrag in Worten.
// Rein gerechnet – Kassenbericht im Browser, Zuwendungsbestätigung im Druckwerk und die Tests rechnen gleich.
import type { Werte } from '../../kern/modell';

export interface Eintrag { id: string; werte: Werte }

export const SPHAEREN = [
  { wert: 'ideell', titel: 'Ideeller Bereich' },
  { wert: 'vermoegen', titel: 'Vermögensverwaltung' },
  { wert: 'zweckbetrieb', titel: 'Zweckbetrieb' },
  { wert: 'wgb', titel: 'Wirtschaftlicher Geschäftsbetrieb' },
];
/** Steuerbar (Umsatzsteuer) sind nur Umsätze außerhalb des ideellen Bereichs. */
export const steuerbar = (sphaere: unknown) => sphaere !== 'ideell';

/** Grenzen der Kleinunternehmerregelung (§ 19 UStG, seit 2025): Vorjahr höchstens 25.000 €, laufendes Jahr höchstens 100.000 €. */
export const GRENZE_VORJAHR = 25000;
export const GRENZE_LAUFEND = 100000;

/** Betrag mit Vorzeichen: Einnahmen positiv, Ausgaben negativ. */
export const vorzeichen = (b: Werte) => (b.art === 'ausgabe' ? -1 : 1) * Number(b.betrag ?? 0);
const cent = (n: number) => Math.round(n * 100) / 100;
const jahrVon = (b: Werte) => Number(String(b.datum ?? '').slice(0, 4));

export interface Bericht {
  jahr: number;
  konten: { id: string; name: string; anfang: number; einnahmen: number; ausgaben: number; ende: number }[];
  sphaeren: { wert: string; titel: string; einnahmen: number; ausgaben: number; ergebnis: number; kategorien: { name: string; einnahmen: number; ausgaben: number }[] }[];
  einnahmen: number; ausgaben: number; ergebnis: number;
  /** steuerbare Einnahmen (netto) im Jahr und im Vorjahr – für die Grenzen der Kleinunternehmerregelung */
  umsatz: number; umsatzVorjahr: number;
  hinweise: string[];
}

/** Kassenbericht eines Jahres. Anfangsbestand: Eröffnungsbestand des Kontos plus alles vor dem Jahr. */
export function kassenbericht(jahr: number, konten: Eintrag[], buchungen: Eintrag[], kleinunternehmer: boolean): Bericht {
  const imJahr = buchungen.filter((b) => jahrVon(b.werte) === jahr);
  const k = konten.map((x) => {
    const eigene = buchungen.filter((b) => b.werte.konto === x.id);
    const vorher = eigene.filter((b) => jahrVon(b.werte) < jahr).reduce((s, b) => s + vorzeichen(b.werte), 0);
    const jetzt = eigene.filter((b) => jahrVon(b.werte) === jahr);
    const ein = jetzt.filter((b) => b.werte.art !== 'ausgabe').reduce((s, b) => s + Number(b.werte.betrag ?? 0), 0);
    const aus = jetzt.filter((b) => b.werte.art === 'ausgabe').reduce((s, b) => s + Number(b.werte.betrag ?? 0), 0);
    const anfang = cent(Number(x.werte.anfangsbestand ?? 0) + vorher);
    return { id: x.id, name: String(x.werte.name ?? ''), anfang, einnahmen: cent(ein), ausgaben: cent(aus), ende: cent(anfang + ein - aus) };
  });
  const sph = SPHAEREN.map((s) => {
    const hier = imJahr.filter((b) => (b.werte.sphaere || 'ideell') === s.wert);
    const kat = new Map<string, { einnahmen: number; ausgaben: number }>();
    for (const b of hier) {
      const n = String(b.werte.kategorie || 'ohne Kategorie'), z = kat.get(n) ?? kat.set(n, { einnahmen: 0, ausgaben: 0 }).get(n)!;
      if (b.werte.art === 'ausgabe') z.ausgaben += Number(b.werte.betrag ?? 0); else z.einnahmen += Number(b.werte.betrag ?? 0);
    }
    const ein = hier.filter((b) => b.werte.art !== 'ausgabe').reduce((x, b) => x + Number(b.werte.betrag ?? 0), 0);
    const aus = hier.filter((b) => b.werte.art === 'ausgabe').reduce((x, b) => x + Number(b.werte.betrag ?? 0), 0);
    return { ...s, einnahmen: cent(ein), ausgaben: cent(aus), ergebnis: cent(ein - aus),
      kategorien: [...kat].map(([name, z]) => ({ name, einnahmen: cent(z.einnahmen), ausgaben: cent(z.ausgaben) })).sort((a, b) => a.name.localeCompare(b.name, 'de')) };
  });
  const umsatzIn = (j: number) => cent(buchungen.filter((b) => jahrVon(b.werte) === j && b.werte.art !== 'ausgabe' && steuerbar(b.werte.sphaere || 'ideell') && b.werte.konto)
    .reduce((s, b) => s + netto(b.werte), 0));
  const umsatz = umsatzIn(jahr), umsatzVorjahr = umsatzIn(jahr - 1);
  const hinweise: string[] = [];
  if (kleinunternehmer && umsatzVorjahr > GRENZE_VORJAHR) hinweise.push(`Steuerbare Umsätze ${jahr - 1}: ${geld(umsatzVorjahr)} – über ${geld(GRENZE_VORJAHR)}. Für ${jahr} gilt die Kleinunternehmerregelung nicht mehr; bitte mit dem Steuerbüro klären.`);
  if (kleinunternehmer && umsatz > GRENZE_LAUFEND * 0.8) hinweise.push(`Steuerbare Umsätze ${jahr}: ${geld(umsatz)} – ${umsatz > GRENZE_LAUFEND ? 'über' : 'nahe an'} ${geld(GRENZE_LAUFEND)}. Mit dem Umsatz, der die Grenze überschreitet, endet die Kleinunternehmerregelung sofort.`);
  const einnahmen = cent(sph.reduce((s, x) => s + x.einnahmen, 0)), ausgaben = cent(sph.reduce((s, x) => s + x.ausgaben, 0));
  return { jahr, konten: k, sphaeren: sph, einnahmen, ausgaben, ergebnis: cent(einnahmen - ausgaben), umsatz, umsatzVorjahr, hinweise };
}

/** Nettobetrag einer Buchung (der Betrag ist brutto; ohne Steuersatz gleich). */
export const netto = (b: Werte) => cent(Number(b.betrag ?? 0) / (1 + Number(b.steuersatz || 0) / 100));

export const geld = (n: number) => `${n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

const EINER = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const ZEHNER = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
function unterTausend(n: number): string {
  const h = Math.floor(n / 100), r = n % 100;
  const rest = r < 20 ? EINER[r]! : (r % 10 ? `${EINER[r % 10]}und` : '') + ZEHNER[Math.floor(r / 10)]!;
  return (h ? `${EINER[h]}hundert` : '') + rest;
}
/** Betrag in Worten wie auf der Zuwendungsbestätigung: „einhundertfünfzig Euro“, „zwölf Euro fünfzig Cent“. */
export function inWorten(betrag: number): string {
  const c = Math.round(betrag * 100), e = Math.floor(c / 100), ct = c % 100;
  const teil = (n: number): string => {
    if (n === 0) return 'null';
    const mio = Math.floor(n / 1e6), tsd = Math.floor((n % 1e6) / 1000), rest = n % 1000;
    return (mio ? `${mio === 1 ? 'eine Million ' : `${unterTausend(mio)} Millionen `}` : '') + (tsd ? `${unterTausend(tsd)}tausend` : '') + (rest ? unterTausend(rest) : '');
  };
  const euro = teil(e).trim().replace(/ein$/, 'eins');
  return `${euro === 'eins' ? 'ein' : euro} Euro${ct ? ` ${teil(ct).replace(/ein$/, 'eins')} Cent` : ''}`;
}
