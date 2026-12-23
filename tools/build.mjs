/** Genera index.html (inglese) e it/index.html (italiano) dai contenuti in content/. Uso: npm run build */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createPieces } from '../assets/board-rules.mjs'
import { GAMES } from '../content/games.mjs'
import { DEMO_LAYOUT, SITE, TEXTS } from '../content/site.mjs'

const ROOT = new URL('../', import.meta.url)

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

/** Larghezza e altezza di un webp (formati VP8 e VP8L), per riservare lo spazio ed evitare salti di pagina. */
function webpSize(file) {
  const bytes = readFileSync(new URL(`assets/img/${file}`, ROOT))
  if (bytes.toString('latin1', 12, 16) === 'VP8 ') return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff]
  throw new Error(`Formato webp non gestito: ${file}`)
}

function image(file, alt, base, { eager = false } = {}) {
  const [width, height] = webpSize(file)
  return `<img src="${base}assets/img/${file}" alt="${escapeHtml(alt)}" width="${width}" height="${height}"${eager ? '' : ' loading="lazy"'} decoding="async">`
}

const wordmark = (name) => {
  const at = name.indexOf('o')
  if (at < 0) return escapeHtml(name)
  return `${escapeHtml(name.slice(0, at))}<span class="ball">o</span>${escapeHtml(name.slice(at + 1))}`
}

function gameAction(game, t) {
  if (game.status !== 'released') return `<p class="status">${escapeHtml(t.status[game.status])}</p>`
  return `<p><a class="store" href="${escapeHtml(game.storeUrl)}">${escapeHtml(t.store)}</a></p>`
}

function gameCopy(game, lang, t, base) {
  const g = game[lang]
  const icon = game.icon ? `<img class="icon" src="${base}assets/img/${game.icon}" alt="" width="72" height="72">` : ''
  const facts = g.facts.length ? `<ul>${g.facts.map((fact) => `<li>${escapeHtml(fact)}</li>`).join('')}</ul>` : ''
  return `<div class="copy">
      <div class="name">${icon}<div><h3 id="${game.id}-name">${escapeHtml(game.name)}</h3><p class="genre">${escapeHtml(g.genre)}</p></div></div>
      <p class="line">${escapeHtml(g.line)}</p>
      <p class="text">${escapeHtml(g.text)}</p>
      ${facts}
      ${gameAction(game, t)}
    </div>`
}

function gameArt(game, lang, base) {
  const g = game[lang]
  if (game.layout === 'strip') {
    return `<div class="worlds">${game.images
      .map((file, i) => `<figure>${image(file, `${g.alt} ${g.captions[i]}`, base)}<figcaption>${escapeHtml(g.captions[i])}</figcaption></figure>`)
      .join('')}</div>`
  }
  return `<div class="shots">${game.images.map((file, i) => image(file, i === 0 ? g.alt : '', base)).join('')}</div>`
}

const gameSection = (game, lang, t, base) => `
  <section class="game ${game.layout}" id="${game.id}" aria-labelledby="${game.id}-name">
    ${gameCopy(game, lang, t, base)}
    ${gameArt(game, lang, base)}
  </section>`

function boardMarkup(t) {
  const pieces = createPieces(DEMO_LAYOUT)
    .map((piece) => `<button type="button" class="piece shape-${piece.shape} r${piece.row} c${piece.col}" data-id="${piece.id}" aria-label="${escapeHtml(t.board.pieces[piece.shape])}"></button>`)
    .join('')
  const data = escapeHtml(JSON.stringify({ layout: DEMO_LAYOUT, texts: t.board }))
  return `<div class="board" data-board="${data}" data-gravity="down" role="group" aria-label="${escapeHtml(t.board.label)}">
      <div class="plate"><div class="holes" aria-hidden="true">${'<i></i>'.repeat(DEMO_LAYOUT.length ** 2)}</div><div class="field">${pieces}</div></div>
      <div class="board-foot"><p class="board-status" role="status">${escapeHtml(t.board.down)}</p><button type="button" class="restart" hidden>${escapeHtml(t.board.restart)}</button></div>
    </div>`
}

export function renderPage(lang) {
  const t = TEXTS[lang]
  const other = lang === 'en' ? 'it' : 'en'
  const base = t.path === '' ? '' : '../'
  const otherHref = `${base}${TEXTS[other].path}index.html`
  const index = GAMES.map(
    (game) => `<li><a href="#${game.id}"><b>${escapeHtml(game.name)}</b><span>${escapeHtml(game[lang].genre)}</span><small>${escapeHtml(t.status[game.status])}</small></a></li>`,
  ).join('')

  return `<!DOCTYPE html>
<!-- Generato da tools/build.mjs: modifica content/ e rilancia "npm run build". -->
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(t.title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${escapeHtml(t.description)}">
<meta name="theme-color" content="#9de4de">
<link rel="canonical" href="${SITE.url}/${t.path}">
<link rel="alternate" hreflang="en" href="${SITE.url}/">
<link rel="alternate" hreflang="it" href="${SITE.url}/it/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${escapeHtml(SITE.name)}">
<meta property="og:title" content="${escapeHtml(t.headline)}">
<meta property="og:description" content="${escapeHtml(t.description)}">
<meta property="og:url" content="${SITE.url}/${t.path}">
<meta property="og:image" content="${SITE.url}/assets/img/share-${lang}.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}assets/img/logo.svg" type="image/svg+xml">
<link rel="preload" href="${base}assets/nunito.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}assets/site.css">
<script type="module" src="${base}assets/board.mjs"></script>
</head>
<body>
<a class="skip" href="#main">${escapeHtml(t.skip)}</a>
<header>
  <a class="brand" href="${base}${t.path}index.html" aria-label="${escapeHtml(SITE.name)}">${wordmark(SITE.name)}</a>
  <nav><a href="#games">${escapeHtml(t.gamesHeading)}</a><a href="${otherHref}" hreflang="${other}" lang="${other}">${escapeHtml(t.otherLanguage)}</a></nav>
</header>
<main id="main">
  <section class="hero">
    <div class="hero-copy">
      <h1>${escapeHtml(t.headline)}</h1>
      <p class="intro">${escapeHtml(t.intro)}</p>
      <p class="try">${escapeHtml(t.tryIt)}</p>
      <a class="cta" href="#games">${escapeHtml(t.toGames)}</a>
    </div>
    ${boardMarkup(t)}
  </section>
  <section class="index" id="games" aria-labelledby="games-heading">
    <h2 id="games-heading">${escapeHtml(t.gamesHeading)}</h2>
    <ul>${index}</ul>
  </section>
${GAMES.map((game) => gameSection(game, lang, t, base)).join('\n')}
  <section class="studio">
    <h2>${escapeHtml(t.studioHeading)}</h2>
    <dl>${t.studio.map(([term, text]) => `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(text)}</dd></div>`).join('')}</dl>
  </section>
</main>
<footer>
  <p class="brand">${wordmark(SITE.name)}</p>
  <p><a href="${base}privacy.html#${t.privacyAnchor}">${escapeHtml(t.privacy)}</a></p>
  <p>© ${SITE.year} ${escapeHtml(SITE.name)}. ${escapeHtml(t.trademark)}</p>
</footer>
</body>
</html>
`
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const lang of Object.keys(TEXTS)) {
    const folder = new URL(TEXTS[lang].path, ROOT)
    mkdirSync(folder, { recursive: true })
    writeFileSync(new URL('index.html', folder), renderPage(lang))
  }
}
