# Decisioni

- Repository privato, separato dai giochi di Tom.
- Gioco in 3D in terza persona (camera dietro al personaggio e all'auto; cambiato dopo la prima prova in prima persona, che sembrava vuota), tono adulto con violenza stilizzata (niente sangue né dettagli realistici).
- Nomi e grafiche originali; niente "GTA" nel nome del progetto.
- Solo strumenti gratuiti.
- Three.js preso da npm e tenuto nel progetto, non da CDN, per funzionare anche offline.
- Il gioco si costruisce da moduli in `src/` con `build.py`, che produce un unico `index.html` con Three.js incorporato (necessario per aprirlo dal file manager del telefono).
- Città a griglia 6x6 isolati: la struttura (strade, corsie, semafori) è pensata per far crescere traffico e missioni.
- Nome del gioco: Asfalto Rovente (scelto il 19 dicembre 2026). Da controllare la disponibilità su itch.io prima di pubblicare.
- Il gioco pubblicato sta in `docs/` (GitHub Pages serve solo la radice o `docs/`); il repository va reso pubblico perché Pages è gratuito solo per i repository pubblici.
- Storia di mafia di fantasia: Famiglia Ferrante, nessun nome o fatto reale. Violenza stilizzata, niente sangue.
- Dicembre 2026: il protagonista ha un modello tutto suo, più dettagliato e con forme arrotondate (`src/07_personaggio.js`). Nel menù, "Nuova partita" apre la scelta tra uomo e donna e tra cinque stili di partenza (malavita anni '20, rapper anni '90, pusher, broker, fuggitivo), ognuno con una versione maschile e una femminile; i vestiti comprati in negozio cambiano solo i colori dello stile. Nomi e loghi originali: la tuta del pusher ha due strisce, non tre; genere e stile restano nel salvataggio e i dialoghi si accordano al genere (`{o|a}` nei testi della storia). I pedoni restano col modello di prima.
