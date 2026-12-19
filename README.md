# Asfalto Rovente

Repository privato di Matteo e Stefano per un gioco per adulti, separato dai giochi di Tom.
Nome scelto da Matteo e Stefano: **Asfalto Rovente** (dicembre 2026).

## Obiettivo
Un gioco in 3D in terza persona, in una città originale, con auto, moto, bici, pedoni, polizia, negozi, armi, rapine e una storia di mafia a capitoli. Il tono è adulto e la violenza è stilizzata: i pedoni cadono, non c'è sangue né dettagli realistici.

## Regole del progetto
- Nomi e grafiche originali: nessun marchio di terzi, nessun nome di persona reale.
- Solo strumenti gratuiti.
- Ogni versione ha Indietro (esce dalla partita salvandola) e Pausa (Esc).

## Struttura
- `docs/`: idee, regole, decisioni prese
- `prototipi/citta-3d/`: prototipo 3D giocabile, si apre con `index.html` (file unico, funziona anche offline)
- `prototipi/citta-3d/src/`: i sorgenti a moduli (01 nucleo, 02 texture, 03 città, 04 veicoli e pedoni, 05 contatti morbidi tra persone, auto e ostacoli (con `G.carImpact`, il punto da cui leggere velocità e tipo di ogni urto), 05 giocatore, 06 interfaccia, 07 barra comandi in basso, 08 negozi e rapine, 09 armi, 10 storia, 11 boss, 12 polizia e vite, 99 avvio) più `template.html`
- `prototipi/citta-3d/build.py`: ricostruisce `index.html` dai sorgenti (`python3 build.py`, che aggiorna anche `docs/`); `test.py` è il test automatico
- `prototipi/citta-3d/vendor/`: Three.js, la libreria 3D presa da npm (versione 0.128.0)
- `ROADMAP.md`: cose da fare e stato di avanzamento

## Come collaborare
Lavorare su un ramo per ogni modifica e aprire una pull request. L'altro la controlla prima di unirla al ramo principale.

## Giocare dal telefono
La cartella `docs/` è il gioco già pronto (installabile come app, con icona). Con GitHub Pages attivo su `docs/` l'indirizzo è `https://matteomurdaca-art.github.io/Asfalto-Rovente/`.
