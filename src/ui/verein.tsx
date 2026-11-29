// Oberfläche der Vereinsmodule über die Bausteine hinaus: Sollstellung, Lastschriftlauf, Kassenbericht.
// Gerechnet wird in den Modulen (beitraege/soll, beitraege/sepa, kasse/rechnen) – hier nur zeigen und als Befehle ausführen.
import { For, Show, createMemo, createSignal } from 'solid-js';
import type { Zeile } from '../kern/befehl';
import { klasseZuPruefen, sollstellung } from '../module/beitraege/soll';
import { vereinsanteil } from '../module/wettkaempfe/beipackzettel';
import { ibanGueltig, lastschriftDatei, pruefen, type Einzug } from '../module/beitraege/sepa';
import { geld, kassenbericht } from '../module/kasse/rechnen';
import { BUERO_ID } from '../module/verwaltung/beipackzettel';
import { ausfuehren, ausfuehrenMehrere, lebende, sicht } from './unterbau/abgleich';
import { darf, neueKennung } from './unterbau/api';
import { hinweis } from './unterbau/meldungen';
import { Auswahlliste } from './baukasten/auswahlliste';
import { Dialog } from './baukasten/dialog';
import { Rahmen } from './baukasten/rahmen';
import { herunterladen } from './baukasten/herunterladen';

const verein = () => sicht.buero?.[BUERO_ID]?.werte ?? {};
const nameVon = (m: Zeile | undefined) => (m ? [m.werte.vorname, m.werte.nachname].filter(Boolean).join(' ') : '');

// ---------- Beiträge: Sollstellung eines Jahres ----------
const [sollOffen, setSollOffen] = createSignal(false);
export const sollstellungOeffnen = () => setSollOffen(true);

export function SollstellungFenster() {
  const [jahr, setJahr] = createSignal(new Date().getFullYear());
  const neu = createMemo(() => (sollOffen() ? sollstellung(jahr(), lebende('mitglied'), lebende('beitragsklasse'), lebende('beitrag'),
    { leistungen: lebende('leistung'), punkte: lebende('punkte'), regel: { punktwert: Number(verein().punktwert ?? 0), hoechst: Number(verein().bonus_hoechst ?? 0) } }) : []));
  const pruefen = createMemo(() => (sollOffen() ? klasseZuPruefen(jahr(), lebende('mitglied'), lebende('beitragsklasse')) : []));
  const summe = () => neu().reduce((s, w) => s + Number(w.betrag), 0);
  const anlegen = () => {
    const n = neu().length;
    ausfuehrenMehrere(neu().map((werte) => ({ objekt: 'beitrag', art: 'anlegen' as const, objektId: neueKennung(), werte: { ...werte, mahnstufe: '0' } })), `Sollstellung ${jahr()}`);
    hinweis(`${n} Beiträge für ${jahr()} angelegt.`);
    setSollOffen(false);
  };
  return (
    <Show when={sollOffen()}>
      <Dialog titel="Sollstellung" onAbbrechen={() => setSollOffen(false)}
        knoepfe={<><button class="knopf" data-abbrechen onClick={() => setSollOffen(false)}>Abbrechen</button>
          <button class="knopf haupt" disabled={!neu().length} onClick={anlegen}>{neu().length} Beiträge anlegen</button></>}>
        <div class="feld"><label for="soll-jahr">Jahr</label>
          <input id="soll-jahr" type="number" inputmode="numeric" value={jahr()} min="2000" max="2100" onInput={(e) => { const n = Number(e.currentTarget.value); if (n > 1999 && n < 2101) setJahr(n); }} /></div>
        <p class="still-text">Für alle Mitglieder mit Status aktiv, passiv oder Jugend, die im Jahr Mitglied sind: Beitrag laut Klasse (im Eintrittsjahr je nach Klasse anteilig), Aufnahmegebühr im Eintrittsjahr, Bonus für bestellte Zusatzleistungen abzüglich der Gutschriften aus dem Vorjahr. Was es für {jahr()} schon gibt, wird nicht noch einmal angelegt.</p>
        <p><b>{neu().length}</b> neue Posten · zusammen <b>{geld(summe())}</b>{neu().some((w) => w.art !== 'basis') ? ` (davon Bonus ${geld(neu().filter((w) => w.art === 'bonus').reduce((s, w) => s + Number(w.betrag), 0))}, Aufnahme ${geld(neu().filter((w) => w.art === 'aufnahme').reduce((s, w) => s + Number(w.betrag), 0))})` : ''}</p>
        <Show when={pruefen().length}><p class="hinweis-kasten">Beitragsklasse prüfen – älter als die Klasse vorsieht: {pruefen().map((x) => `${nameVon(sicht.mitglied?.[x.mitglied.id])} (${x.alter}, ${x.klasse})`).join(', ')}</p></Show>
      </Dialog>
    </Show>
  );
}

// ---------- Beiträge: ein Lastschriftlauf ----------
export function Lastschriftlauf(p: { lauf: Zeile }) {
  const darfAendern = () => darf('beitrag', 'schreiben');
  const imLauf = () => lebende('beitrag').filter((b) => b.werte.lauf === p.lauf.id);
  const offene = () => lebende('beitrag').filter((b) => b.werte.stand === 'offen' && b.werte.zahlart === 'lastschrift' && !b.werte.lauf
    && String(b.werte.faellig ?? '') <= String(p.lauf.werte.einzug ?? ''));
  const mitglied = (b: Zeile) => sicht.mitglied?.[String(b.werte.mitglied)];
  const zweck = (b: Zeile) => String(p.lauf.werte.zweck || 'Mitgliedsbeitrag {zeitraum} Nr. {nr}')
    .replace('{zeitraum}', String(b.werte.zeitraum ?? '')).replace('{nr}', String(mitglied(b)?.werte.nr ?? '')).replace('{name}', nameVon(mitglied(b)));
  const einzuege = (): Einzug[] => imLauf().map((b) => {
    const m = mitglied(b)?.werte ?? {};
    return { endToEnd: `${String(m.nr || b.id.slice(0, 8))}-${String(b.werte.zeitraum ?? '')}`, betrag: Number(b.werte.betrag ?? 0),
      mandat: String(m.mandat_ref || m.nr || ''), mandatDatum: String(m.mandat_datum ?? ''), name: String(m.kontoinhaber || nameVon(mitglied(b))),
      iban: String(m.iban ?? ''), bic: String(m.bic ?? ''), zweck: zweck(b) };
  });
  const glaeubiger = () => ({ name: String(verein().name ?? ''), iban: String(verein().iban ?? ''), bic: String(verein().bic ?? ''), glaeubigerId: String(verein().glaeubiger_id ?? '') });
  const fehler = createMemo(() => pruefen(glaeubiger(), einzuege()));
  const summe = () => imLauf().reduce((s, b) => s + Number(b.werte.betrag ?? 0), 0);
  const dazu = () => ausfuehrenMehrere(offene().map((b) => ({ objekt: 'beitrag', art: 'aendern' as const, objektId: b.id, werte: { lauf: p.lauf.id, stand: 'im_lauf' } })), 'Offene Beiträge in den Lauf');
  const raus = (b: Zeile) => ausfuehren({ objekt: 'beitrag', art: 'aendern', objektId: b.id, werte: { lauf: null, stand: 'offen' } }, 'Beitrag aus dem Lauf nehmen');
  const datei = () => {
    herunterladen(lastschriftDatei(glaeubiger(), einzuege(), String(p.lauf.werte.einzug), `${String(p.lauf.werte.name)} ${String(p.lauf.werte.einzug)}`), `Lastschrift ${String(p.lauf.werte.name)}.xml`, 'application/xml');
    if (p.lauf.werte.stand === 'entwurf') ausfuehren({ objekt: 'lastschrift', art: 'aendern', objektId: p.lauf.id, werte: { stand: 'datei' } }, 'SEPA-Datei erzeugt');
  };
  const konten = () => lebende('konto').filter((k) => k.werte.art === 'bank');
  const [konto, setKonto] = createSignal('');
  // eingezogen: Beiträge bezahlt, die Summe als eine Buchung (Mitgliedsbeiträge, ideeller Bereich) – ein Schritt, auch rückgängig
  const buchen = () => {
    const k = konto() || konten()[0]?.id;
    if (!k) { hinweis('Erst ein Bankkonto anlegen (Kasse → Konten).', { art: 'fehler' }); return; }
    ausfuehrenMehrere([
      ...imLauf().map((b) => ({ objekt: 'beitrag', art: 'aendern' as const, objektId: b.id, werte: { stand: 'bezahlt', bezahlt_am: String(p.lauf.werte.einzug) } })),
      { objekt: 'buchung', art: 'anlegen' as const, objektId: neueKennung(), werte: { datum: String(p.lauf.werte.einzug), art: 'einnahme', betrag: Math.round(summe() * 100) / 100,
        text: `Lastschrift ${String(p.lauf.werte.name)} (${imLauf().length} Beiträge)`, konto: k, sphaere: 'ideell', kategorie: 'Mitgliedsbeiträge', kennung: `lastschrift|${p.lauf.id}` } },
      { objekt: 'lastschrift', art: 'aendern' as const, objektId: p.lauf.id, werte: { stand: 'eingezogen' } },
    ], `Lastschrift „${String(p.lauf.werte.name)}“ als eingezogen buchen`);
  };
  return (
    <fieldset>
      <legend>Beiträge im Lauf<span class="anzahl">{imLauf().length}</span></legend>
      <p class="still-text">Summe {geld(summe())}{offene().length ? ` · ${offene().length} weitere offene Lastschrift-Beiträge fällig bis zum Einzug` : ''}</p>
      <Show when={darfAendern() && p.lauf.werte.stand !== 'eingezogen'}>
        <div class="reihe">
          <Show when={offene().length}><button class="knopf" onClick={dazu}>Offene Beiträge übernehmen</button></Show>
          <button class="knopf haupt" disabled={!!fehler().length} onClick={datei}>SEPA-Datei</button>
        </div>
      </Show>
      <Show when={fehler().length && imLauf().length}><ul class="feld-fehler"><For each={fehler().slice(0, 8)}>{(f) => <li>{f}</li>}</For></ul></Show>
      <ul class="kontakt-projekte"><For each={imLauf()}>{(b) => (
        <li><span>{nameVon(mitglied(b))} · {String(b.werte.zeitraum ?? '')} · {geld(Number(b.werte.betrag ?? 0))}{ibanGueltig(mitglied(b)?.werte.iban) ? '' : ' · IBAN fehlt'}</span>
          <Show when={darfAendern() && p.lauf.werte.stand !== 'eingezogen'}><button type="button" class="knopf klein still" aria-label="Aus dem Lauf nehmen" onClick={() => raus(b)}>✕</button></Show></li>
      )}</For></ul>
      <Show when={darfAendern() && p.lauf.werte.stand === 'datei' && darf('buchung', 'schreiben')}>
        <div class="reihe">
          <Show when={konten().length > 1}><Auswahlliste titel="Bankkonto" wert={konto() || konten()[0]!.id} optionen={konten().map((k) => ({ wert: k.id, titel: String(k.werte.name) }))} onWert={(w) => setKonto(w ?? '')} /></Show>
          <button class="knopf haupt" onClick={buchen}>Als eingezogen buchen</button>
        </div>
      </Show>
    </fieldset>
  );
}

// ---------- Kasse: Kassenbericht ----------
export function Kassenbericht() {
  const jahre = createMemo(() => [...new Set([new Date().getFullYear(), ...lebende('buchung').map((b) => Number(String(b.werte.datum ?? '').slice(0, 4))).filter((j) => j > 1999)])].sort((a, b) => b - a));
  const [jahr, setJahr] = createSignal(new Date().getFullYear());
  const b = createMemo(() => kassenbericht(jahr(), lebende('konto'), lebende('buchung'), verein().umsatzsteuer !== 'regel'));
  return (
    <Rahmen schluessel="kasse.bericht" inhalt={<section class="blatt">
      <div class="reihe"><h2>Kassenbericht {jahr()}</h2>
        <Auswahlliste titel="Jahr" wert={String(jahr())} optionen={jahre().map((j) => ({ wert: String(j), titel: String(j) }))} onWert={(w) => setJahr(Number(w))} /></div>
      <For each={b().hinweise}>{(h) => <p class="hinweis-kasten">{h}</p>}</For>
      <table class="bericht">
        <thead><tr><th>Konto</th><th class="zahl">Anfang</th><th class="zahl">Einnahmen</th><th class="zahl">Ausgaben</th><th class="zahl">Ende</th></tr></thead>
        <tbody><For each={b().konten}>{(k) => <tr><td>{k.name}</td><td class="zahl">{geld(k.anfang)}</td><td class="zahl">{geld(k.einnahmen)}</td><td class="zahl">{geld(k.ausgaben)}</td><td class="zahl">{geld(k.ende)}</td></tr>}</For></tbody>
        <tfoot><tr><td>Zusammen</td><td class="zahl">{geld(b().konten.reduce((s, k) => s + k.anfang, 0))}</td><td class="zahl">{geld(b().einnahmen)}</td><td class="zahl">{geld(b().ausgaben)}</td><td class="zahl">{geld(b().konten.reduce((s, k) => s + k.ende, 0))}</td></tr></tfoot>
      </table>
      <For each={b().sphaeren.filter((s) => s.einnahmen || s.ausgaben)}>{(s) => (
        <table class="bericht">
          <thead><tr><th>{s.titel}</th><th class="zahl">Einnahmen</th><th class="zahl">Ausgaben</th></tr></thead>
          <tbody><For each={s.kategorien}>{(k) => <tr><td>{k.name}</td><td class="zahl">{geld(k.einnahmen)}</td><td class="zahl">{geld(k.ausgaben)}</td></tr>}</For></tbody>
          <tfoot><tr><td>Ergebnis {geld(s.ergebnis)}</td><td class="zahl">{geld(s.einnahmen)}</td><td class="zahl">{geld(s.ausgaben)}</td></tr></tfoot>
        </table>
      )}</For>
      <p class="still-text">Ergebnis {jahr()}: {geld(b().ergebnis)} · steuerbare Umsätze {geld(b().umsatz)} (Vorjahr {geld(b().umsatzVorjahr)}){verein().umsatzsteuer === 'regel' ? ' · regelbesteuert' : ' · Kleinunternehmer'}</p>
    </section>} />
  );
}

// ---------- Wettkämpfe: Mitglieder melden, Startgeld mit Vereinsanteil, Antritt, Bonuspunkte, Forderung bei Nichtantritt ----------
export function Startmeldungen(p: { wettkampf: Zeile }) {
  const schreiben = () => darf('startmeldung', 'schreiben');
  const meldungen = () => lebende('startmeldung').filter((x) => x.werte.wettkampf === p.wettkampf.id);
  const frei = () => { const drin = new Set(meldungen().map((x) => x.werte.mitglied)); return lebende('mitglied').filter((m) => !drin.has(m.id) && m.werte.status !== 'ausgetreten')
    .map((m) => ({ wert: m.id, titel: nameVon(m) })).sort((a, b) => a.titel.localeCompare(b.titel, 'de')); };
  const melden = (mid: string) => {
    const m = sicht.mitglied?.[mid]; const sg = Number(p.wettkampf.werte.startgeld ?? 0);
    const anteil = vereinsanteil(sg, sicht.beitragsklasse?.[String(m?.werte.beitragsklasse ?? '')]?.werte);
    ausfuehren({ objekt: 'startmeldung', art: 'anlegen', objektId: neueKennung(), werte: { wettkampf: p.wettkampf.id, mitglied: mid, startgeld: sg, vereinsanteil: anteil, stand: 'gemeldet' } }, `${nameVon(m)} melden`);
  };
  const jahr = () => String(p.wettkampf.werte.datum ?? '').slice(0, 4);
  // angetreten: Bonuspunkte je Start, wenn der Wettkampf eine Leistung nennt – ein Schritt, auch rückgängig
  const angetreten = (x: Zeile) => ausfuehrenMehrere([
    { objekt: 'startmeldung', art: 'aendern' as const, objektId: x.id, werte: { stand: 'angetreten' } },
    ...(p.wettkampf.werte.leistung && !lebende('punkte').some((q) => q.werte.kennung === `start|${x.id}`) ? [{ objekt: 'punkte', art: 'anlegen' as const, objektId: neueKennung(),
      werte: { mitglied: String(x.werte.mitglied), leistung: String(p.wettkampf.werte.leistung), jahr: jahr(), anzahl: 1, datum: String(p.wettkampf.werte.datum ?? ''), notiz: String(p.wettkampf.werte.name ?? ''), kennung: `start|${x.id}` } }] : []),
  ], 'Angetreten');
  // nicht angetreten ohne triftigen Grund: der Vereinsanteil wird zur Forderung (wie ein Beitrag, kommt in Lastschrift oder Mahnung)
  const nichtAngetreten = (x: Zeile) => ausfuehrenMehrere([
    { objekt: 'startmeldung', art: 'aendern' as const, objektId: x.id, werte: { stand: 'nicht_angetreten', triftig: false } },
    ...(Number(x.werte.vereinsanteil) > 0 ? [{ objekt: 'beitrag', art: 'anlegen' as const, objektId: neueKennung(), werte: { mitglied: String(x.werte.mitglied), jahr: jahr(), art: 'startgeld',
      zeitraum: `Startgeld ${String(p.wettkampf.werte.name ?? '')}`, betrag: Number(x.werte.vereinsanteil), faellig: new Date().toISOString().slice(0, 10), stand: 'offen',
      zahlart: String(sicht.mitglied?.[String(x.werte.mitglied)]?.werte.zahlart || 'lastschrift'), kennung: `start|${x.id}` } }] : []),
  ], 'Nicht angetreten');
  const summe = () => meldungen().reduce((s, x) => s + Number(x.werte.vereinsanteil ?? 0), 0);
  return (
    <fieldset>
      <legend>Startmeldungen<span class="anzahl">{meldungen().length}</span></legend>
      <p class="still-text">Vereinsanteil zusammen {geld(summe())}</p>
      <ul class="kontakt-projekte"><For each={meldungen()}>{(x) => (
        <li><span>{nameVon(sicht.mitglied?.[String(x.werte.mitglied)])} · {geld(Number(x.werte.startgeld ?? 0))} (Verein {geld(Number(x.werte.vereinsanteil ?? 0))}) · {String(x.werte.stand ?? '')}</span>
          <Show when={schreiben() && x.werte.stand === 'gemeldet'}>
            <span class="reihe"><button class="knopf klein" onClick={() => angetreten(x)}>angetreten</button><button class="knopf klein still" onClick={() => nichtAngetreten(x)}>nicht angetreten</button></span>
          </Show></li>
      )}</For></ul>
      <Show when={schreiben()}><Auswahlliste titel="Mitglied melden" platzhalter="+ Mitglied melden …" wert={null} optionen={frei()} onWert={(w) => { if (w) melden(w); }} /></Show>
    </fieldset>
  );
}
