# Progetto adulto condiviso

Repository privato di Matteo e Stefano per un gioco per adulti, separato dai giochi di Tom.
Il nome del progetto è ancora da decidere: finché non c'è, la cartella e il repository si chiamano così.

## Obiettivo
Un gioco in 3D in terza persona, in una città originale, con auto, pedoni e polizia. Il tono è adulto e la violenza è stilizzata: i pedoni cadono, non c'è sangue né dettagli realistici.

## Regole del progetto
- Nomi e grafiche originali: nessun marchio di terzi, nessun nome di persona reale.
- Solo strumenti gratuiti.
- Ogni versione ha Indietro (esce dalla partita salvandola) e Pausa (Esc).

## Struttura
- `docs/`: idee, regole, decisioni prese
- `prototipi/citta-3d/`: prototipo 3D giocabile, si apre con `index.html` (file unico, funziona anche offline)
- `prototipi/citta-3d/src/`: i sorgenti a moduli (01 nucleo, 02 texture, 03 città, 04 auto e pedoni, 05 giocatore, 06 interfaccia, 07 avvio) più `template.html`
- `prototipi/citta-3d/build.py`: ricostruisce `index.html` dai sorgenti (`python3 build.py`); `test.py` è il test automatico
- `prototipi/citta-3d/vendor/`: Three.js, la libreria 3D presa da npm (versione 0.128.0)
- `ROADMAP.md`: cose da fare e stato di avanzamento

## Come collaborare
Lavorare su un ramo per ogni modifica e aprire una pull request. L'altro la controlla prima di unirla al ramo principale.
