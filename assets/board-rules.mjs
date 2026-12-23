/** Regole di Gravity Spin in versione ridotta (senza muri), pure: le usano la pagina, la generazione e i test. */
export const CYCLE = ['down', 'right', 'up', 'left']
const NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1]]

export const createPieces = (layout) =>
  layout.flatMap((line, row) =>
    [...line].flatMap((symbol, col) => (symbol === '.' ? [] : [{ id: row * line.length + col, shape: Number(symbol), row, col }])),
  )

export const gravityAt = (turn) => CYCLE[turn % CYCLE.length]

export function groupOf(pieces, start) {
  const group = [start]
  for (const piece of group) {
    for (const [dRow, dCol] of NEIGHBOURS) {
      const next = pieces.find((other) => other.row === piece.row + dRow && other.col === piece.col + dCol)
      if (next && next.shape === start.shape && !group.includes(next)) group.push(next)
    }
  }
  return group
}

export function fall(pieces, direction, size) {
  const [line, along] = direction === 'down' || direction === 'up' ? ['col', 'row'] : ['row', 'col']
  const floorAtEnd = direction === 'down' || direction === 'right'
  const depth = (piece) => (floorAtEnd ? size - 1 - piece[along] : piece[along])
  return pieces.map((piece) => {
    const below = pieces.filter((other) => other[line] === piece[line] && depth(other) < depth(piece)).length
    return { ...piece, [along]: floorAtEnd ? size - 1 - below : below }
  })
}

export function clearGroup(pieces, group, turn, size) {
  return fall(pieces.filter((piece) => !group.includes(piece)), gravityAt(turn), size)
}

export const hasMoves = (pieces) => pieces.some((piece) => groupOf(pieces, piece).length > 1)

/** Minimo di mosse per svuotare il tabellone, oppure undefined se non è possibile. */
export function fewestMoves(start, size) {
  let frontier = [start]
  for (let turn = 0; frontier.length > 0; turn++) {
    if (frontier.some((pieces) => pieces.length === 0)) return turn
    const next = new Map()
    for (const pieces of frontier) {
      for (const piece of pieces) {
        const group = groupOf(pieces, piece)
        if (group.length < 2) continue
        const moved = clearGroup(pieces, group, turn, size)
        next.set(moved.map((p) => `${p.row}${p.col}${p.shape}`).sort().join(), moved)
      }
    }
    frontier = [...next.values()]
  }
  return undefined
}
