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
declare const ROWS: readonly [readonly ['top-left', 'top-center', 'top-right'], readonly ['middle-left', 'middle', 'middle-right'], readonly ['bottom-left', 'bottom-center', 'bottom-right']];
export type Position = (typeof ROWS)[number][number];
/** The nine places in reading order. */
export declare const POSITIONS: readonly Position[];
/** The place an arrow key goes to; the same one at an edge, null for any other key. */
export declare function positionAfterKey(current: Position, key: string): Position | null;
export {};
