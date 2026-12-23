# Sito di Giodex

Vetrina dei giochi, in inglese (`/`) e italiano (`/it/`). Pagine statiche: nessun server, nessun cookie, nessuna dipendenza, font incluso nel sito.

Lo stesso repository ospita `privacy.html` e `app-ads.txt`, collegati agli store e ad AdMob su https://cybergiorgio.github.io: **non spostarli né rinominarli**.

## Modificare i contenuti

| Cosa | Dove |
| --- | --- |
| Aggiungere un gioco o cambiarne stato e testi | `content/games.mjs` |
| Nome dell'azienda, indirizzo del sito, testi comuni | `content/site.mjs` |
| Colori e impaginazione (una regola `#id-del-gioco` per ogni gioco) | `assets/site.css` |
| Immagini (webp, circa 640 px di larghezza) | `assets/img/` |

Poi `npm run build` rigenera `index.html` e `it/index.html` (da non modificare a mano) e `npm test` controlla testi, immagini e pagine. Serve solo Node 20 o successivo.

Quando un gioco esce: `status: 'released'` e `storeUrl` con il link del Play Store. L'etichetta diventa il pulsante per scaricarlo.

## Pubblicazione

Unendo su `main`, GitHub Pages aggiorna https://cybergiorgio.github.io. Su Cloudflare Pages o Vercel si collega il repository senza comando di build e con la cartella principale come output. Se cambia l'indirizzo, aggiorna `SITE.url` e rigenera.

## Immagini e licenze

- Schermate prese dai giochi e dai prototipi. In quelle di Rift Runner corre il robot RobotExpressive (Quaternius, CC0), non i personaggi Mixamo.
- Font Nunito, licenza SIL OFL (`assets/nunito-LICENSE.txt`).
