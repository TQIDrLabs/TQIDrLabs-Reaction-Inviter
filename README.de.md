<p align="center"><img src="tqidrlabs-logo.png" width="96" alt="TQIDr Labs"></p>

# TQIDr Labs Reaction Inviter

[English](README.md) | [Français](README.fr.md) | [Español](README.es.md) | [Italiano](README.it.md) | **Deutsch** | [Português](README.pt.md) | [Русский](README.ru.md) | [العربية](README.ar.md)

Chrome-Erweiterung, die von einer Facebook-Seite aus, die du verwaltest, die Personen, die auf deine Beiträge reagiert haben, einlädt, die Seite mit „Gefällt mir“ zu markieren. Sie geht deine Beiträge durch, öffnet das Reaktionsfenster und klickt bei jeder noch nicht eingeladenen Person auf „Einladen“.

<p align="center">
  <img src="panneau-de.png" width="420" alt="Fenster der Erweiterung" valign="top">
  <img src="popup-de.png" width="300" alt="Fortschrittsfeld unten rechts auf Facebook" valign="top">
</p>

> **Unabhängiges Projekt.** Diese Erweiterung ist weder mit Meta oder Facebook verbunden noch von ihnen genehmigt oder gesponsert. „Facebook“ ist eine Marke von Meta Platforms, Inc. und wird hier nur zur Beschreibung der Funktion genannt.

## Neu in Version 3: die beiden Facebook-Oberflächen

Anfang Dezember 2026 hat Facebook eine neue Oberfläche für Seiten eingeführt. Die Leiste, die zeigte, wer reagiert hat, ist aus dem Beitrags-Feed verschwunden. Die Versionen 2.x fanden die Reaktionsliste daher nicht mehr, und der Durchlauf blieb hängen.

**Version 3 behebt diese Blockade.** Für jeden Beitrag öffnet die Erweiterung dessen Insights-Seite, auf der die Reaktionsliste weiterhin verfügbar ist. Sie gelangt dorthin über den Aufrufzähler des Beitrags oder über die Schaltfläche für Insights und Werbeanzeigen, je nachdem, was Facebook anzeigt. Danach bearbeitet sie die Liste, kehrt zum Feed zurück und geht zum nächsten Beitrag.

**Seiten mit der bisherigen Oberfläche funktionieren weiterhin.** Sie folgen demselben Weg über die Insights. Bei einem Beitrag, für den Facebook keine Insights bereitstellt, etwa bei manchen geteilten Reels, öffnet die Erweiterung die Reaktionen direkt aus dem Feed, wie es die früheren Versionen taten.

Die Erweiterung muss nicht wissen, welche Oberfläche deine Seite anzeigt. Beide Fälle wurden unter realen Bedingungen auf mehreren Seiten getestet.

**Eine vollständigere Anzeige.**

- **Fortschrittsfeld auf Facebook:**
  - die laufende Version steht in der Kopfzeile;
  - ein Balken zeigt die gesendeten Einladungen im Verhältnis zum gewählten Maximum;
  - das Feld „Beiträge“ zeigt, wie weit der Durchlauf ist (zum Beispiel 26 / 27, läuft), und wie viele Beiträge du übersprungen hast;
  - das Feld „Reaktionen“ zeigt den Fortschritt des aktuellen Beitrags (analysierte Reaktionen von der von Facebook angegebenen Gesamtzahl) und die Summe der Sitzung;
  - die Schaltfläche „Diesen Beitrag überspringen“ bricht den aktuellen Beitrag ab und geht zum nächsten;
  - der aufklappbare Bereich „Details“ fasst Beiträge ohne Reaktionen, Anomalien (ihre Anzahl erscheint auch im Titel des Bereichs), aus Sicherheitsgründen übersprungene Umfragen und die Liste der übersprungenen Beiträge mit ihren Links zusammen;
  - die Schaltfläche „Bericht“ lädt eine anonymisierte Diagnose der Sitzung herunter, die auch nach dem Neuladen der Seite erhalten bleibt.
- **Fenster der Erweiterung:**
  - 8 Sprachflaggen in zwei Reihen;
  - neu geschriebene Erklärungen für jeden Modus;
  - detaillierte Statistiken in einem Bereich „Details“, standardmäßig zugeklappt.

## Wichtiger Hinweis

- Facebook kann ein Konto, das viele Einladungen sendet, einschränken oder sperren, und seine Nutzungsbedingungen regeln Automatisierungen. **Du nutzt die Erweiterung auf eigenes Risiko**, und mit Maß. Der Autor haftet nicht für die Folgen.
- Vernünftiges Ziel: **100 Einladungen pro Tag** (Standardgrenze). An aktiven Tagen erreichen 100 bereits viele Personen; an ruhigen Tagen geht die Erweiterung zu älteren Beiträgen zurück.
- Hör bei der ersten Einschränkungsmeldung von Facebook auf.
- Die Erweiterung versucht weder menschliches Verhalten nachzuahmen noch Erkennungen zu umgehen: Sie handelt sichtbar auf der angezeigten Seite, mit einstellbarer Verzögerung.

## Funktionsweise

- Zwei Modi: **Ganze Seite** (automatischer Durchlauf des Feeds) oder **Ein Beitrag**.
- Oberfläche in **8 Sprachen** (Englisch, Französisch, Spanisch, Italienisch, Deutsch, Portugiesisch, Russisch, Arabisch): Flaggen oben im Fenster der Erweiterung (standardmäßig die Sprache von Chrome).
- Automatische Erkennung, keine Kalibrierung, unabhängig von der Oberfläche der Seite.
- Jeder Start prüft die Beiträge erneut, ohne sich etwas zu merken: Es können neue Reaktionen hinzugekommen sein. Bereits eingeladene Personen werden übersprungen.
- Sicherheit: Es wird kein Klick gesendet, solange das Fenster nicht als echtes Reaktionsfenster erkannt ist; nur die Schaltflächen „Einladen“ dieses Fensters werden angeklickt. Reaktionen auf Kommentare werden nie geöffnet, und Umfragen werden bearbeitet, ohne je die Abstimmung zu berühren.

## Verwendung

### Ganze Seite

1. Öffne deine Seite auf facebook.com und handle als Seite. Schließe alle offenen Facebook-Fenster (Nachrichten, Benachrichtigungen, Reaktionen).
2. Klicke auf das Symbol der Erweiterung, wähle die Einladungsgrenze (standardmäßig 100) und dann **Einladungen auf der Seite starten**.
3. Das Fenster der Erweiterung schließt sich. Der Durchlauf beginnt mit dem ersten Beitrag der Seite und folgt der Reihenfolge des Feeds. Für jeden Beitrag öffnet die Erweiterung dessen Insights und dann die Reaktionsliste. Sie wählt „Alle“, lädt jede einladbare Person ein und kehrt zum Feed zurück.
4. Verfolge den Fortschritt im Feld unten rechts auf Facebook. Du kannst es verschieben und einklappen. **Pause**, **Anhalten** und **Diesen Beitrag überspringen** sind jederzeit verfügbar.
5. Ist die Grenze erreicht, fügt **Fortsetzen (+N)** dieselbe Menge hinzu und macht an derselben Stelle weiter, ohne von vorn zu beginnen.

Lass den Facebook-Tab während des Durchlaufs sichtbar. In einem Hintergrund-Tab verlangsamt Chrome die Seite, und der Durchlauf kommt viel langsamer voran.

### Ein Beitrag

1. Öffne die Reaktionsliste des Beitrags, nicht die eines Kommentars. Klicke auf die Reaktions-Emojis unter dem Beitrag oder, falls deine Seite sie nicht anzeigt, öffne die Insights des Beitrags und klicke dort auf die Emojis.
2. Lass dieses Fenster offen, klicke auf das Symbol der Erweiterung und dann auf **Einladungen starten**.
3. Die Erweiterung wählt bei Bedarf „Alle“, scrollt die Liste bis zum Ende und lädt jede einladbare Person ein. Das Maximum dieses Modus wird in den **Erweiterten Einstellungen** festgelegt (0 = keine eigene Grenze der Erweiterung).

### Erweiterte Einstellungen

- **Verzögerung zwischen zwei Klicks:** standardmäßig 2.500 ms, von 1.000 bis 30.000 ms.
- **Maximum für den Modus „Ein Beitrag“.**
- **Automatisierte Steuerung durch Claude:** nur für Entwicklungstests. Lass dieses Kästchen leer.

### Wenn die Erweiterung pausiert

Das Feld erklärt immer die Ursache und was zu tun ist. Die häufigsten Fälle:

- **Ein anderes Facebook-Fenster ist offen** (zum Beispiel der Hinweis, dass deine Seite aktualisiert wurde): Schließe es und klicke dann auf **Fortsetzen**.
- **Das Reaktionsfenster ist verschwunden oder hat sich verändert**: Prüfe, ob es noch offen ist, und klicke dann auf **Fortsetzen**.
- **Du hast die Ausgangsseite verlassen**: Kehre zur Seite zurück und klicke dann auf **Fortsetzen**.
- **Facebook scheint die Einladungen zu begrenzen**: Hör auf und warte. Wer es weiter versucht, kann die Einschränkung verlängern.

## Installation (Entwicklermodus)

1. Lade das Zip der neuesten Version im Bereich **Releases** (rechte Spalte) herunter und entpacke es.
2. Öffne `chrome://extensions` und aktiviere den **Entwicklermodus**.
3. Klicke auf **Entpackte Erweiterung laden** und wähle den Ordner, der `manifest.json` enthält.
4. Öffne deine Facebook-Seite (mit Facebook in einer dieser 8 Sprachen), klicke auf das Symbol der Erweiterung und starte.

Falls eine ältere Version installiert ist, deaktiviere sie zuerst, damit nicht zwei Instanzen laufen.

## Datenschutz

Es werden keine Daten über das Internet gesendet, und weder Beiträge noch Namen werden gespeichert. In Chrome bleiben nur lokale Einstellungen (Verzögerung, Grenze, gewählte Sprache) und der letzte, anonymisierte Diagnosebericht erhalten.

## Support und Diagnose

Bei Problemen öffne das Fenster der Erweiterung, klicke auf **„Sitzungsdiagnose kopieren“** (auch ohne Fehler verfügbar) und füge das Ergebnis in ein *Issue* ein. Der Bericht enthält Zähler, technische Angaben (Chrome-Version, Sprache, Fenstergröße) und anonymisierte Seitenstrukturen, ohne Namen, Profile oder Beitragstexte. Lies ihn vor dem Veröffentlichen durch.

## Bekannte Einschränkungen

- Unter realen Bedingungen auf Facebook in **Englisch**, **Französisch**, **Spanisch**, **Italienisch**, **Deutsch**, **Portugiesisch**, **Russisch** und **Arabisch** getestet, mit einer gesendeten und bestätigten Einladung pro Sprache. Andere Facebook-Sprachen werden nicht unterstützt (die Erkennung beruht auf genauen Bezeichnungen). Facebook ändert seine Seiten oft: Ein Update kann die Erkennung beeinträchtigen (die Diagnose hilft bei der Korrektur).
- Ein Beitrag, für den Facebook keine Insights bereitstellt und dessen Reaktionen nicht im Feed erscheinen, kann nicht bearbeitet werden: Er wird beiseitegelegt und unter den Anomalien im Bereich „Details“ gezählt.

## Versionsverlauf

[CHANGELOG.md](CHANGELOG.md) (auf Französisch)

## Lizenz

[MIT](LICENSE) — © 2026 TQIDr Labs. Logo und Name TQIDr Labs bleiben Eigentum ihres Urhebers.
