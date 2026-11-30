# Vereino – Regeln für die Arbeit an diesem Repo

Diese Datei gilt für jede Sitzung und jedes Werkzeug, das an diesem Code arbeitet (Claude-Chats, Claude Code aus der App, externe Entwickler:innen). Antworten und Commit-Texte auf Deutsch.

## Grundsätze
- **Herkunft:** Der Kern (Befehlsprotokoll, Datenmodell im Beipackzettel, Rechte in der Datenbank, Baukasten der Oberfläche, Druckwerk, Versandstelle, KI-Ausgang) ist am 29.11.2026 aus `MatthiasKnauff/bauportal-neu` kopiert und von allem Bau-Spezifischen befreit worden. Seitdem entwickelt er sich hier unabhängig. Die Vereinssoftware heißt **Vereino** (entschieden 30.11.2026; Domain noch prüfen) und ist ein Produkt für viele Vereine: je Verein eine eigene Installation mit Einrichtungsassistent.
- **Ursache statt „Sahne“.** Fehler immer an der Ursache beheben. Keine zusätzlichen Absicherungen, Umwege oder Doppelprüfungen, die einen Fehler nur verdecken – auch nicht vorschlagen. Vor dem Beheben kurz sagen, wo die Ursache liegt und was geändert wird.
- **Bausteine wiederverwenden.** Gleiche Funktion = gleicher Baustein (Rückgängig, Detailkarte, Tabelle, Baum, Dialoge …). Vorhandene Bausteine nutzen und dabei möglichst andere überflüssig machen. Anpassungen nur über die vorgesehenen Stellschrauben eines Bausteins, nie „drüber programmieren“. Fehlt eine Stellschraube (z. B. einen Teil ausblenden), wird sie im Baustein eingebaut und dann genutzt – nie den Baustein kopieren und nie von außen (CSS, Umwege) überdecken (27.11.2026, gilt in der Regel immer). Was codetechnisch sehr aufwendig wird, bauen, wenn die Tests grün sind, und danach melden (27.11.2026); fragen nur bei Bedienung oder Recht.
- **Look & Feel** wie im neuen Bauportal. Aufbau jeder App: Kopfleiste, Abfolge-Leiste (nur mit Abfolge), Menüleiste (Vorwärts/Rückwärts am Anfang), darunter Baum links · Inhalt Mitte · Details rechts; links/rechts ausblendbar, keine gemeinsame Fußzeile.
- **Bedienregeln:** OK speichert und schließt, Abbrechen verwirft mit Rückfrage, links Abbrechen/rechts Hauptknopf · Dialoge nur über Knöpfe schließen · keine Systemdialoge (eigene Auswahl statt nativer Listen) · Kontextmenü höchstens 9 Punkte (27.11.2026, vorher 6) · kein horizontaler Scrollbalken in der Standardbreite (Ausnahme 27.11.2026: Tabellen mit einer Spalte je Bieter:in, z. B. Preisspiegel – die LV-Spalten bleiben dabei links stehen) · Spaltenauswahl und -reihenfolge in allen Tabellen · Dinge direkt verschiebbar ohne Bearbeiten-Modus · Warte-Hinweis ab 1,5 s · Elemente springen beim Eintragen nicht.
- **Geschwindigkeit:** höchstens 50 ms je Klick – als Grenze in den Tests.
- **Nie zu viele Meldungen:** Erinnerungen und Systemmails laufen über die eine zentrale Stelle, gebündelt und zurückhaltend voreingestellt.
- **Datenschutz zuerst:** Alles, was an eine KI geht, läuft über den KI-Ausgang (Anonymisierung, Protokoll, Kostendeckel). KI schlägt vor, der Mensch bestätigt.
- **Dateiablage:** Originale bleiben im Dateisystem, in der Datenbank höchstens Vorschaubilder. Standard ist die Vereinsablage im Docker-Volume (`<VOLUME_NAME>-ablage`, entschieden 30.11.2026); ein Dateiserver (SMB) ist wahlweise unter Verwaltung → Ablage. Der Testserver darf nur einen Dateiserver nicht beschreiben – die eigene Ablage schon. Vereinsdokumente ohne Projekt (Satzung, Protokolle, Verträge) liegen im Ordner „Verein“ (`VEREINSORDNER`, entschieden 30.11.2026); die Dateien-App zeigt ihn, wenn kein Projekt gewählt ist.
- **Mocks/Entwürfe hell**; offene Entscheidungen rot, entschiedene grün.

## Architektur (Kurzfassung)
TypeScript (Server und Oberfläche, SolidJS), PostgreSQL; Python nur für Hilfsdienste (`dienste/`: Datei, Druck, KI). Jede Änderung ist ein Befehl im Protokoll (Rückgängig, Abgleich, Herkunft je Wert). Datenmodell einmal im Beipackzettel des Moduls beschreiben (`src/module/*/beipackzettel.ts`), alles andere daraus erzeugen. Rechte sitzen in der Datenbank. Den aktuellen Aufbau zeigt `tools/aufbau.mjs` bzw. Verwaltung → Aufbau – vor größeren Änderungen dort lesen.

## Arbeitsablauf
- Vor dem Push: `npm run typen` und `npm test` lokal grün; bei Oberflächen-Änderungen auch `npm run test:klick`.
- Vor dem Push `git pull --rebase` (mehrere Sitzungen können parallel pushen).
- Push auf `main` → Testserver (Portainer-Stack „verein-test“, Zweig `deploy-test`). Produktion (Stack „verein-prod“, Zweig `deploy-prod`) nur über ein Release, das Matthias selbst freigibt. Repo, Pipeline und Stacks hat die Deploy-Automatik angelegt.
- Nach jedem Push melden: Liste der Änderungen, welcher Build grün ist und was damit auf dem Testserver ist, dazu der Freigabe-Link mit der nächsten Versionsnummer: `https://github.com/MatthiasKnauff/verein/releases/new?tag=v<nächste Version>&target=main`. Wenn der Build fertig ist, eine Push-Nachricht schicken.
- Fragen an Matthias zum Anklicken stellen, gesammelt am Anfang eines Blocks; nach seinem GO ohne Rückfrage bis zur ersten fertigen Version durcharbeiten.
- **Nicht anhalten** (26.11.2026): ohne Pause weiterarbeiten, Rückfragen sammeln – Matthias fragt regelmäßig selbst, ob Fragen offen sind.
- **Reihenfolge halten** (26.11.2026): Was Matthias zwischendurch in den Chat wirft, kommt auf die Liste – nicht sofort einschieben. Bei der eigenen Reihenfolge bleiben, außer er sagt ausdrücklich etwas anderes.
- **Zwischenstände etwa halbstündlich** auf den Testserver pushen (wenn grün).
- **App fertig melden** (27.11.2026): Wenn eine App aus Sicht von Claude durch ist, ausdrücklich melden („App X durch – bitte ansehen“) mit kurzer Liste: was da ist, was bewusst anders/weggelassen ist, wo Matthias draufschauen soll.
- Zeitangaben nicht in Entwickler-Tagen/Wochen.
- Handbuch und Dokumentation nicht nach jedem Build neu erstellen – nur auf Zuruf.

## Fachliches (Verein)
- Module: Mitglieder (Stammdaten, Status, Abteilungen, Beitragsklassen, SEPA-Mandat, Einwilligungen) · Beiträge (Sollstellung, offene Posten, Zahlungserinnerung, SEPA-Lastschrift pain.008) · Kasse (Konten, Buchungen nach den vier Sphären, Kassenbericht, Zuwendungsbestätigung) · Adressen · Projekte & Veranstaltungen · Verwaltung.
- Beitragsordnung (Vorlage: Beitragsordnung des LT Starlight Team Essen, als Muster im Einrichtungsassistenten): Basisbeitrag je Klasse, Fälligkeitstag 1–31, im Eintrittsjahr wahlweise anteilig je Klasse, Aufnahmegebühr im Eintrittsjahr, Bonuspunkte (Zusatzleistungen kosten Punkte, Mitarbeit bringt Punkte, Verrechnung im Folgejahr, Höchstwert, Punktwert in den Vereinsdaten), Hinweis „älter als die Klasse“. Modul Wettkämpfe: Startmeldungen, Vereinsanteil am Startgeld je Klasse, Nichtantritt → Forderung, Start → Bonuspunkte. Aufnahmeantrag als Ausdruck (ausgefüllt oder leer, Unterschrift in der Vorschau).
- Gerechnet wird rein in den Modulen (`module/beitraege/soll.ts`, `sepa.ts`, `module/kasse/rechnen.ts`) – Browser, Druckwerk und Tests rechnen gleich.
- Umsatzsteuer je Verein (Verwaltung → Verein → Steuer): Kleinunternehmer (§ 19 UStG, Grenzen 25.000 € Vorjahr / 100.000 € laufendes Jahr) oder regelbesteuert. Steuersatz nur außerhalb des ideellen Bereichs.
