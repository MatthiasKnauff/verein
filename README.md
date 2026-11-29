# Vereinsverwaltung

Software für Vereine: Mitglieder, Beiträge mit SEPA-Lastschrift, Kasse mit Kassenbericht und Zuwendungsbestätigungen,
Adressen, Projekte & Veranstaltungen. Ein Produkt für viele Vereine – je Verein eine eigene Installation mit Einrichtungsassistent.

Gebaut nach dem Konzept des neuen Bauportals (Kern übernommen aus `MatthiasKnauff/bauportal-neu`): TypeScript und SolidJS,
PostgreSQL, ein Programm im Docker, jede Änderung ein Befehl im Protokoll (Rückgängig, Abgleich), Datenmodell einmal im
Beipackzettel des Moduls beschrieben, Rechte in der Datenbank, dieselben Bausteine in allen Apps.

## So kommt eine Änderung auf die Server

1. **Push auf `main`** – GitHub prüft (Typen, Tests, Dienste, Klick unter 50 ms) und baut das Image. Die Pipeline schreibt die
   fertige Compose-Datei in den Zweig `deploy-test`, Portainer aktualisiert den **Testserver**.
2. **Testserver ansehen** – oben steht „Testserver – wird vX.Y.Z“.
3. **Release freigeben** – neues Release auf GitHub anlegen. Die Pipeline baut das Image mit der Versionsnummer, schreibt es
   in `deploy-prod`, Portainer aktualisiert den **Produktivserver**.

Repo, Pipeline und die Portainer-Stacks hat die Deploy-Automatik angelegt (Port und Volume kommen aus dem Stack: `HOST_PORT`, `VOLUME_NAME`).

## Module

| Modul | Was es kann |
|---|---|
| Mitglieder | Stammdaten, Status (aktiv, passiv, Jugend, Ehrenmitglied, ausgetreten), Abteilungen, Funktionen, Beitragsklasse, Familie, SEPA-Mandat, Einwilligungen, Mitgliederliste |
| Beiträge | Sollstellung je Jahr und Turnus (nichts doppelt), offene Posten, Zahlungserinnerung, Lastschriftläufe mit SEPA-Datei (pain.008.001.08), Buchen nach dem Einzug |
| Kasse | Konten, Buchungen nach Sphären und Kategorien, Umsatzsteuer, Kassenbericht mit Blick auf die Kleinunternehmergrenzen, Zuwendungsbestätigung |
| Adressen | Firmen, Personen, Behörden (Sponsoren, Hallen, Ämter …) |
| Projekte & Veranstaltungen | Feste, Turniere, Fahrten – wer mitarbeitet, sieht das Projekt |
| Verwaltung | Verein, Benutzer, Rollen (Vorstand, Kassenwart:in, Übungs-/Abteilungsleitung, Helfer:in, Gast) und Rechte, Mail, KI, Updates, Aufbau |

## Entwickeln

```
npm ci
npm run typen && npm test          # Tests brauchen PostgreSQL (TEST_DATABASE_URL)
npm run dev:server & npm run dev:ui
```
