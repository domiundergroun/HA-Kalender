<p align="center">
  <img src="https://raw.githubusercontent.com/domiundergroun/HA-Kalender/main/images/logo.png" alt="HA-Kalender" width="160">
</p>

<h1 align="center">HA-Kalender</h1>
<p align="center">Übersichtskalender für Home Assistant – die nächsten 7 Tage, Woche und Monat auf einen Blick.<br><sub>Version 1.2.2</sub></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/domiundergroun/HA-Kalender/main/images/screenshot-7-tage.png" alt="7-Tage-Ansicht" width="360">
  <img src="https://raw.githubusercontent.com/domiundergroun/HA-Kalender/main/images/screenshot-monat.png" alt="Monatsansicht" width="460">
</p>

Eine Lovelace-Karte für Home Assistant, gemacht für das Wand-Tablet:
- **Sofort da:** Termine werden auf dem Gerät gespeichert und beim Öffnen sofort angezeigt. Die Aktualisierung vom Kalenderserver läuft unauffällig im Hintergrund (Standard: alle 5 Minuten und jedes Mal, wenn das Tablet aufwacht).
- **Drei Ansichten** oben rechts umschaltbar:
  - **7 Tage** (Standard): nur die Tage mit Terminen; ohne Termine steht dort „Keine Termine in den nächsten 7 Tagen“
  - **Woche**: 7 Spalten nebeneinander (auf schmalen Bildschirmen untereinander)
  - **Monat**: Monatsraster mit farbigen Terminen, darunter die Termine des angetippten Tags
- **Oben rechts:** ➕ für einen neuen Termin, daneben das **Zahnrad ⚙️**. Darunter die Pfeile zum Weiterblättern; ein Tipp auf das Datum springt zurück zu heute.
- **Zahnrad ⚙️:** Kalender auswählen, jedem Kalender eine **Farbe** und ein **Symbol** geben, Standard-Ansicht festlegen
- **Passende Symbole je Termin:** Die Karte erkennt am Titel, worum es geht, und zeigt z. B. 🎂 bei Geburtstagen, 🗑️/♻️ bei der Müllabfuhr, 🦷 beim Zahnarzt, 🏖️ im Urlaub oder 💬 bei Meetings. Passt nichts, wird das Symbol des Kalenders genommen (abschaltbar im Zahnrad-Menü).
- Über 70 Symbole zur Auswahl, sortiert nach Themen (Haushalt, Feiern, Sport, Gesundheit, Reisen …)
- **Termine erstellen** über ➕ – standardmäßig ganztägig und im eingestellten Standard-Kalender
- **Eigene Symbole** für Personen: Mann (`hkal:mann`), Frau (`hkal:frau`) und Paar (`hkal:paar`) – auch in anderen Karten nutzbar

  <img src="https://raw.githubusercontent.com/domiundergroun/HA-Kalender/main/images/personen-icons.png" alt="Personen-Symbole" width="420">

- **Termin antippen** zeigt die Details; Termine können dort auch gelöscht werden
- Laufende Termine sind mit „jetzt“ markiert, vergangene werden blasser
- Nach 10 Minuten ohne Bedienung springt die Karte automatisch zurück auf heute und die Standard-Ansicht
- Optik passend zur [Temperatur Übersicht Card](https://github.com/domiundergroun/HA---temperatur-card), helles und dunkles Design

Die Karte braucht keine weiteren HACS-Abhängigkeiten. Sie funktioniert mit jedem Kalender in Home Assistant (CalDAV, Google, Lokaler Kalender, Abfallkalender …).

## Installation über HACS (empfohlen)
1. Gehe zu **HACS → ⋮ → Benutzerdefinierte Repositories**.
2. Trage als Repository `https://github.com/domiundergroun/HA-Kalender` ein und wähle den Typ **Dashboard** (bei älteren HACS-Versionen „Lovelace“).
3. Suche „HA-Kalender“, lade die Karte herunter und lade die Seite neu.
4. Neue Versionen erscheinen danach automatisch in HACS als Update.

## Manuelle Installation
1. Kopiere `ha-kalender-card.js` nach `/config/www/`, zum Beispiel mit dem File-Editor- oder Samba-Add-on.
2. Gehe zu **Einstellungen → Dashboards → ⋮ → Ressourcen → Ressource hinzufügen**:
   - URL: `/local/ha-kalender-card.js?v=1.2.2`
   - Typ: **JavaScript-Modul**
3. Lade die Seite neu. Leere in der App falls nötig den Cache.

Bei einem Update erhöhst du die `?v=`-Nummer in der Ressourcen-URL, damit der Browser die neue Version lädt.

## Karte einfügen und einrichten
1. Dashboard → **✏️ Bearbeiten → Karte hinzufügen** → nach **„HA-Kalender“** suchen → **Speichern**.
2. In der Karte auf das **Zahnrad ⚙️** oben rechts tippen:
   - **Kalender:** mit dem Schalter auswählen, welche Kalender angezeigt werden. Ein Tipp auf den Kalender öffnet Farbe, Symbol und Anzeigename.
   - **Neue Termine:** welcher Kalender beim ➕ vorausgewählt ist und ob neue Termine standardmäßig ganztägig sind.
   - **Anzeige:** Standard-Ansicht, Anzahl Tage, Überschrift, Aktualisierungsintervall.
   - **Zwischenspeicher:** leeren und alles neu laden, falls einmal etwas nicht stimmt.
3. **Speichern** – fertig.

<p align="center"><img src="https://raw.githubusercontent.com/domiundergroun/HA-Kalender/main/images/screenshot-einstellungen.png" alt="Einstellungen" width="420"></p>

Die Zahnrad-Einstellungen werden in Home Assistant beim angemeldeten Benutzer gespeichert (und zusätzlich auf dem Gerät). Nutzt das Tablet einen eigenen Benutzer, richte die Karte am besten direkt auf dem Tablet ein – oder lege die Kalender per YAML fest (siehe unten), dann gelten sie für alle.

Ohne Einstellungen zeigt die Karte zunächst alle Kalender an.

## Optionen (YAML, alle optional)
| Option | Beschreibung | Standard |
|---|---|---|
| `view` | Standard-Ansicht: `list` (7 Tage), `week` oder `month` | `list` |
| `days` | Anzahl Tage in der Listenansicht (1–14) | 7 |
| `show_empty_days` | Tage ohne Termine anzeigen | `false` |
| `refresh_minutes` | Wie oft die Termine im Hintergrund neu geladen werden | 5 |
| `max_height` | Maximale Höhe in Pixel; darüber wird in der Karte gescrollt | – |
| `title` | Überschrift unter dem Datum | – |
| `auto_icons` | Passendes Symbol je Termin anhand des Titels | `true` |
| `allday_default` | Neue Termine standardmäßig ganztägig | `true` |
| `default_calendar` | Kalender, der beim Erstellen vorausgewählt ist | erster beschreibbarer |
| `calendars` | Liste der Kalender mit `entity`, `color`, `icon`, `name` | alle |

Ein Beispiel findest du in `beispiel-konfiguration.yaml`. Werte aus dem Zahnrad-Menü haben Vorrang vor YAML.

## Hinweise
- **Termine erstellen/löschen** geht nur bei Kalendern, die das unterstützen (z. B. Lokaler Kalender, CalDAV, Google). Reine Lesekalender sind im Zahnrad-Menü mit „nur lesen“ markiert.
- Bei Serienterminen wird beim Löschen nur der angetippte Termin entfernt.
- Ist der Kalenderserver nicht erreichbar, zeigt die Karte die gespeicherten Termine weiter an und unten erscheint „Offline“.
