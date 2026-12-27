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
import { positionAfterKey, POSITIONS, type Position } from '../domain/position.ts';
import { useRovingChoice } from './use-roving-choice.ts';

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

const NONE: readonly Position[] = [];

export function PositionGrid({
    label,
    value,
    names,
    onChange,
    disabled = false,
    describedBy,
}: PositionGridProps): JSX.Element {
    const choice = useRovingChoice<Position>({
        value,
        reachable: disabled ? NONE : POSITIONS,
        afterKey: (_places, current, key) => positionAfterKey(current, key),
        onChange,
    });
    return (
        <div class="hui-position" data-disabled={disabled ? 'true' : 'false'}>
            <div
                role="radiogroup"
                class="hui-position__grid"
                aria-label={label}
                aria-describedby={describedBy}
                aria-disabled={disabled ? true : undefined}
                onKeyDown={choice.onKeyDown}
            >
                {POSITIONS.map((place) => (
                    <button
                        key={place}
                        type="button"
                        role="radio"
                        class="hui-position__place"
                        aria-checked={place === value}
                        aria-label={names[place]}
                        title={names[place]}
                        tabIndex={choice.tabIndexOf(place)}
                        disabled={disabled}
                        ref={choice.refOf(place)}
                        onClick={() => choice.choose(place)}
                    />
                ))}
            </div>
            <span class="hui-position__name">{names[value]}</span>
        </div>
    );
}
