/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * Where something stands in a box: a grid of nine places, the chosen one filled, and its name beside the grid.
 *
 * The places are a radio group with one stop of the Tab key, on the chosen place; the arrow keys go across and down as
 * the places lie, no further than the edge, and the focus goes with the choice, so a screen reader says the name of
 * the place. The grid keeps left on the left in a page written from right to left: the places are those of the box.
 */
import type { JSX } from 'preact';
import { type Position } from '../domain/position.ts';
export interface PositionGridProps {
    /** The group's accessible name; translated. */
    readonly label: string;
    readonly value: Position;
    /** The name of each place ("Top left"); translated. */
    readonly names: Readonly<Record<Position, string>>;
    readonly onChange: (value: Position) => void;
    /** Locked: dimmed, and none of the places can be chosen. */
    readonly disabled?: boolean | undefined;
    readonly describedBy?: string | undefined;
}
export declare function PositionGrid({ label, value, names, onChange, disabled, describedBy, }: PositionGridProps): JSX.Element;
