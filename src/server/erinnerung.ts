// Erinnerungen der Module: Wer eine Frist setzt, wird daran erinnert. Die Erinnerung ist eine Nachricht im Postausgang
// (Art „Erinnerung“, fällig am Tag der Erinnerung) – die zentrale Versandstelle bündelt und verschickt sie. Ändert sich die Frist
// oder wird die Quelle gelöscht, ändert sich die wartende Erinnerung mit.
import { randomUUID } from 'node:crypto';
import type { Befehl } from '../kern/befehl';
import type { Werte } from '../kern/modell';
import { regelAnmelden } from './protokoll';

const VORLAUF_TAGE = 14;
const deutsch = (iso: string) => iso.split('-').reverse().join('.');
const tageVor = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) - n * 864e5).toISOString().slice(0, 10);

export function erinnerungsregelnAnmelden(): void {
  // Bestellfrist einer Zusatzleistung beim Verband (z. B. Startpass bis 01.11. des Vorjahres): 14 Tage vorher eine Erinnerung an
  // die Person, die die Frist gesetzt hat – mit den Mitgliedern, die die Leistung bestellt haben
  regelAnmelden('leistung', 'erinnerung', {
    async vor(c, b, vorher, werte) {
      if (werte && 'frist' in werte && (b.art === 'anlegen' || werte.frist !== vorher?.frist))
        werte.erinnern = werte.frist ? String((await c.query('select bp_ich() as ich')).rows[0].ich ?? '') || null : null;
    },
    async nach(c, b, vorher, werte) {
      if (b.art === 'aendern' && !werte) return [];
      const quelle = `leistung|${b.objektId}`;
      if (b.art === 'loeschen') return abgleichen(c, b, quelle, null, [], false, null);
      const e = { ...(vorher as Werte | undefined), ...werte } as Werte;
      const an = e.frist && e.art === 'kosten' ? await empfaenger(c, e.erinnern, null) : [];
      const wer = an.length ? (await c.query("select vorname, nachname from o_mitglied where not geloescht and status <> 'ausgetreten' and $1 = any(string_to_array(zusatzleistungen, ',')) order by nachname, vorname", [b.objektId])).rows : [];
      const soll = an.length ? {
        betreff: `Frist ${deutsch(String(e.frist))}: ${String(e.name ?? '')} beim Verband bestellen`,
        text: `Bis zum ${deutsch(String(e.frist))} „${String(e.name ?? '')}“ für ${wer.length} Mitglied${wer.length === 1 ? '' : 'er'} bestellen:\n${wer.map((z) => `– ${[z.vorname, z.nachname].filter(Boolean).join(' ')}`).join('\n') || '– noch niemand'}\n\nDanach in der Bonusleistung die Frist für das nächste Jahr eintragen.`,
        faellig: tageVor(String(e.frist), VORLAUF_TAGE),
      } : null;
      return abgleichen(c, b, quelle, soll, an, b.art === 'anlegen' || 'frist' in (werte ?? {}) || 'erinnern' in (werte ?? {}), null);
    },
  });
}

type Abfrage = { query: (sql: string, werte?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> };
/** An wen eine Erinnerung geht: wer die Frist gesetzt hat – mit der Einstellung „an mich und die Bauleitung des Projekts“ auch die
 *  Mitglieder des Projekts. */
export async function empfaenger(c: Abfrage, wer: unknown, projekt: unknown): Promise<string[]> {
  const setzer = wer ? (await c.query('select email, erinnerung from o_benutzer where id = $1 and not geloescht and not gesperrt', [wer])).rows[0] : undefined;
  const weitere = setzer?.erinnerung === 'projekt' && projekt ? (await c.query(`select b.email from o_projekt_mitglied m join o_benutzer b on b.id = m.benutzer
    where m.projekt = $1 and not m.geloescht and not b.geloescht and not b.gesperrt and b.id <> $2`, [projekt, wer])).rows.map((z) => String(z.email ?? '')) : [];
  return [...new Set([String(setzer?.email ?? ''), ...weitere].map((x) => x.trim().toLowerCase()).filter((x) => x.includes('@')))];
}
/** Die wartende Erinnerung einer Quelle auf den Sollstand bringen: ändern, verwerfen oder (neu gesetzt) anlegen – je Empfänger:in eine. */
export async function abgleichen(c: Abfrage, b: Befehl, quelle: string, soll: { betreff: string; text: string; faellig: string } | null, an: string[], neu: boolean, projekt: unknown): Promise<Befehl[]> {
  const warten = (await c.query("select id, an from o_nachricht where quelle = $1 and stand = 'wartet' and not geloescht", [quelle])).rows.map((z) => ({ id: String(z.id), an: String(z.an).trim().toLowerCase() }));
  const folge = (objektId: string, art: Befehl['art'], w: Werte): Befehl => ({ id: randomUUID(), objekt: 'nachricht', art, objektId, werte: w, gesehen: b.gesehen });
  if (!soll) return warten.map((x) => folge(x.id, 'aendern', { stand: 'verworfen' }));
  const w: Werte = { betreff: soll.betreff, text: soll.text, faellig: soll.faellig };
  return [
    ...warten.map((x) => (an.includes(x.an) ? folge(x.id, 'aendern', w) : folge(x.id, 'aendern', { stand: 'verworfen' }))),
    ...(neu || warten.length ? an.filter((a) => !warten.some((x) => x.an === a)).map((a) => folge(randomUUID(), 'anlegen', { ...w, an: a, art: 'erinnerung', stand: 'wartet', projekt: (projekt as string | null) ?? null, quelle })) : []),
  ];
}
