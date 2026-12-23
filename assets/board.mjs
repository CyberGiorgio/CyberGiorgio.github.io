import { clearGroup, createPieces, fewestMoves, gravityAt, groupOf, hasMoves } from './board-rules.mjs'

const board = document.querySelector('[data-board]')
if (board) startBoard(board)

function startBoard(root) {
  const { layout, texts } = JSON.parse(root.dataset.board)
  const field = root.querySelector('.field')
  const status = root.querySelector('.board-status')
  const restart = root.querySelector('.restart')
  const size = layout.length
  const best = fewestMoves(createPieces(layout), size)
  const buttons = new Map([...field.querySelectorAll('.piece')].map((button) => [Number(button.dataset.id), button]))
  let pieces = createPieces(layout)
  let turn = 0

  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key])

  function message() {
    if (pieces.length === 0) return fill(texts.won, { moves: turn, best })
    return hasMoves(pieces) ? texts[gravityAt(turn)] : texts.stuck
  }

  function draw() {
    root.dataset.gravity = gravityAt(turn)
    for (const [id, button] of buttons) {
      const piece = pieces.find((candidate) => candidate.id === id)
      button.disabled = !piece
      if (!piece) continue
      button.style.setProperty('--row', piece.row)
      button.style.setProperty('--col', piece.col)
      button.setAttribute('aria-label', fill(texts.piece, { shape: texts.pieces[piece.shape], row: piece.row + 1, col: piece.col + 1 }))
    }
    status.textContent = message()
    restart.hidden = turn === 0
  }

  function tap(id) {
    const piece = pieces.find((candidate) => candidate.id === id)
    if (!piece) return
    const group = groupOf(pieces, piece)
    if (group.length < 2) {
      status.textContent = texts.single
      return
    }
    pieces = clearGroup(pieces, group, turn, size)
    turn += 1
    draw()
    const next = pieces[0] ? buttons.get(pieces[0].id) : restart
    next.focus({ preventScroll: true })
  }

  field.addEventListener('click', (event) => {
    const button = event.target.closest('.piece')
    if (button) tap(Number(button.dataset.id))
  })
  restart.addEventListener('click', () => {
    pieces = createPieces(layout)
    turn = 0
    draw()
    buttons.get(pieces[0].id).focus({ preventScroll: true })
  })
  draw()
}
