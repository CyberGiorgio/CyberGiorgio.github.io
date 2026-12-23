import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { clearGroup, createPieces, fall, fewestMoves, groupOf } from '../assets/board-rules.mjs'
import { GAMES } from '../content/games.mjs'
import { DEMO_LAYOUT, TEXTS } from '../content/site.mjs'
import { renderPage } from '../tools/build.mjs'

const ROOT = new URL('../', import.meta.url)
const LANGS = Object.keys(TEXTS)

test('il livello in apertura si risolve in 4 mosse, come nel gioco', () => {
  assert.equal(fewestMoves(createPieces(DEMO_LAYOUT), DEMO_LAYOUT.length), 4)
})

test('i pezzi cadono verso il lato indicato senza sovrapporsi', () => {
  const pieces = createPieces(['1..', '...', '0.2'])
  const at = (direction) => fall(pieces, direction, 3).map(({ shape, row, col }) => [shape, row, col])
  assert.deepEqual(at('down'), [[1, 1, 0], [0, 2, 0], [2, 2, 2]])
  assert.deepEqual(at('up'), [[1, 0, 0], [0, 1, 0], [2, 0, 2]])
  assert.deepEqual(at('right'), [[1, 0, 2], [0, 2, 1], [2, 2, 2]])
})

test('togliere un gruppo elimina solo i pezzi collegati', () => {
  const pieces = createPieces(['0.0', '0..', '1.0'])
  const group = groupOf(pieces, pieces[0])
  assert.equal(group.length, 2)
  assert.equal(clearGroup(pieces, group, 0, 3).length, 3)
})

test('ogni gioco ha testi nelle due lingue, uno stato valido e immagini esistenti', () => {
  for (const game of GAMES) {
    for (const lang of LANGS) for (const key of ['genre', 'line', 'text', 'alt']) assert.ok(game[lang][key], `${game.id} ${lang} ${key}`)
    assert.ok(game.status in TEXTS.en.status, game.id)
    if (game.status === 'released') assert.match(game.storeUrl ?? '', /^https:\/\/play\.google\.com\//, game.id)
    for (const file of [...game.images, ...(game.icon ? [game.icon] : [])]) assert.ok(existsSync(new URL(`assets/img/${file}`, ROOT)), file)
  }
})

test('le pagine pubblicate corrispondono ai contenuti (altrimenti: npm run build)', () => {
  for (const lang of LANGS) assert.equal(readFileSync(new URL(`${TEXTS[lang].path}index.html`, ROOT), 'utf8'), renderPage(lang))
})

test('privacy e app-ads.txt, usati dagli store, restano al loro posto', () => {
  assert.match(readFileSync(new URL('app-ads.txt', ROOT), 'utf8'), /^google\.com, pub-\d+, DIRECT/)
  assert.ok(existsSync(new URL('privacy.html', ROOT)))
})
