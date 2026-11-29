# Sleerace – grijs prototype (fase 2)

Speelbare versie: https://claude.ai/artifact/FR8YbyQvQYgTdbsWi7Sowy
Ontwerp en beslissingen: het Game Design Document (zie de projectnotitie in het Claude-project "Slee game").

## Bouwen
    npm install            # three + esbuild
    node build.mjs 5       # 1 = stap a … 5 = stap e; resultaat: dist/index.html (één bestand)

## Testen
    node test/sim.test.mjs   # rijdt het parcours en volledige races met de stuurautomaat
    node test/shot.mjs …     # headless schermafbeeldingen (Playwright + Chrome)
    node test/touch.mjs      # start-knop en twee duimen tegelijk

## Bestanden
- src/tune.js     alle instelbare waarden, velden van het tuning-paneel, moeilijkheid, opslag
- src/track.js    parcours als lijst segmenten (lengte, bocht, kleur, bomen, items, schans) + shortcut
- src/sim.js      slee-model, crash-toestand, stuurautomaat, race, klassement, items, elastiek
- src/view.js     Three.js-beeld (blokjes), camera, sneeuwspray
- src/hud.js      meters, plaats, routebalk, itemvak
- src/input.js    twee voeten: linker- en rechterhelft van het scherm, toetsen ← → spatie, T = tuning
- src/main.js     spelverloop, schermen, tuning-paneel
- src/index.template.html   pagina en opmaak; de bundel wordt erin gezet

dist/index.html is de versie die als artifact gepubliceerd is (29 nov 2026, stap f).
