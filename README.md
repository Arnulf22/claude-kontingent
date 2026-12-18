# Kontingent – Claude-Mod

Zeigt das **5-Stunden-** und das **Wochen-Kontingent** deines Claude-Plans wieder mit einem Klick an.

- In der Fußzeile unter dem Eingabefeld steht ein kleines **„Kontingent ▴“**, eingefärbt nach dem kritischsten Limit (grün unter 70 %, orange ab 70 %, rot ab 90 %).
- Ein Klick darauf öffnet über dem Eingabefeld einen Kasten mit farbigen Balken, Prozent und Reset-Zeitpunkt (z. B. „Reset 15:00 (in 4 h 39 min)“); ein weiterer Klick schließt ihn.
- Die Werte aktualisieren sich nach jeder Antwort von Claude. Reset-Zeiten werden in deutscher Zeit (Europe/Berlin) angezeigt.

Funktioniert nur mit einem Claude-Abo (Pro/Max), da nur dort Plan-Limits gemeldet werden.

## Installation

In einer Terminal-Sitzung von Claude Code:

```
/plugin install kontingent --marketplace Arnulf22/claude-kontingent
```

Die Frage `Add marketplace?` mit `y` bestätigen, dann den Bereich (user) mit Enter wählen.

Aus einer Shell:

```
claude plugin install kontingent --marketplace Arnulf22/claude-kontingent
```

In der Desktop-App (wo `/plugin` nicht läuft): auf **+** neben dem Eingabefeld klicken, dann **Plugins** → **Add marketplace** mit `Arnulf22/claude-kontingent`, danach **Add plugin**.
