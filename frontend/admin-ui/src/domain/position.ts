/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The nine places of a box where something can stand, and how the arrow keys go from one to another: across and down,
 * as the places lie on the screen, and no further than the edge.
 */

/** The places row by row, each row from the left to the right. */
const ROWS = [
    ['top-left', 'top-center', 'top-right'],
    ['middle-left', 'middle', 'middle-right'],
    ['bottom-left', 'bottom-center', 'bottom-right'],
] as const;

export type Position = (typeof ROWS)[number][number];

/** The nine places in reading order. */
export const POSITIONS: readonly Position[] = Object.freeze(ROWS.flat());

const COLUMNS = ROWS[0].length;

interface Move {
    readonly across: number;
    readonly down: number;
}

const MOVES: ReadonlyMap<string, Move> = new Map([
    ['ArrowRight', { across: 1, down: 0 }],
    ['ArrowLeft', { across: -1, down: 0 }],
    ['ArrowDown', { across: 0, down: 1 }],
    ['ArrowUp', { across: 0, down: -1 }],
]);

/** The place an arrow key goes to; the same one at an edge, null for any other key. */
export function positionAfterKey(current: Position, key: string): Position | null {
    const move = MOVES.get(key);
    if (move === undefined) {
        return null;
    }
    const index = POSITIONS.indexOf(current);
    const row = ROWS[Math.floor(index / COLUMNS) + move.down];
    return row?.[(index % COLUMNS) + move.across] ?? current;
}
