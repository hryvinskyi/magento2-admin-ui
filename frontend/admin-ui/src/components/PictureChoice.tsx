/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * A choice of one among a few, each a card with a picture: the picture at the left, the name with an optional badge
 * and a line under it at the right. The picture is the caller's drawing (a glyph, an inline SVG) and is decorative.
 *
 * The cards are a radio group with one stop of the Tab key, on the chosen card; the arrow keys choose the neighbour,
 * wrapping at the ends and passing over a card out of reach, and the focus goes with the choice. A card is announced
 * by its name, with its badge and its line as the description. Pressing the chosen card says nothing.
 */
import type { ComponentChildren, JSX } from 'preact';
import { choiceAfterKey } from '../domain/arrow-choice.ts';
import { Badge } from './Badge.tsx';
import { useRovingChoice } from './use-roving-choice.ts';

export interface PictureOption {
    readonly value: string;
    /** Translated. */
    readonly label: string;
    /** A line under the name; translated. */
    readonly description?: string | undefined;
    /** Drawn in a box of 60 by 48 pixels, in the current colour. */
    readonly picture: ComponentChildren;
    /** A short tag beside the name ("In use"); translated. */
    readonly badge?: string | undefined;
    /** This option alone cannot be chosen now. */
    readonly disabled?: boolean | undefined;
}

export interface PictureChoiceProps {
    /** Unique on the page; the ids of the cards' names and lines derive from it. */
    readonly id: string;
    /** The group's accessible name; translated. */
    readonly label: string;
    /** The chosen option's value; a value that is none of them leaves every card unchosen. */
    readonly value: string;
    readonly options: readonly PictureOption[];
    readonly onChange: (value: string) => void;
    /** Locked: dimmed, and none of the options can be chosen. */
    readonly disabled?: boolean | undefined;
    readonly describedBy?: string | undefined;
}

export function PictureChoice({
    id,
    label,
    value,
    options,
    onChange,
    disabled = false,
    describedBy,
}: PictureChoiceProps): JSX.Element {
    const reachable = disabled ? [] : options.filter((option) => option.disabled !== true).map((option) => option.value);
    const choice = useRovingChoice({ value, reachable, afterKey: choiceAfterKey, onChange });
    return (
        <div
            role="radiogroup"
            id={id}
            class="hui-pictures"
            aria-label={label}
            aria-describedby={describedBy}
            aria-disabled={disabled ? true : undefined}
            onKeyDown={choice.onKeyDown}
        >
            {options.map((option, index) => {
                const part = `${id}-${index}`;
                const details = [
                    option.badge === undefined ? null : `${part}-badge`,
                    option.description === undefined ? null : `${part}-description`,
                ].filter((detail) => detail !== null);
                return (
                    <button
                        key={option.value}
                        type="button"
                        role="radio"
                        class="hui-picture"
                        data-value={option.value}
                        aria-checked={option.value === value}
                        aria-labelledby={`${part}-label`}
                        aria-describedby={details.length === 0 ? undefined : details.join(' ')}
                        tabIndex={choice.tabIndexOf(option.value)}
                        disabled={!reachable.includes(option.value)}
                        ref={choice.refOf(option.value)}
                        onClick={() => choice.choose(option.value)}
                    >
                        <span class="hui-picture__image" aria-hidden="true">{option.picture}</span>
                        <span class="hui-picture__text">
                            <span class="hui-picture__head">
                                <span id={`${part}-label`} class="hui-picture__label">{option.label}</span>
                                {option.badge === undefined
                                    ? null
                                    : <span id={`${part}-badge`}><Badge>{option.badge}</Badge></span>}
                            </span>
                            {option.description === undefined ? null : (
                                <span id={`${part}-description`} class="hui-picture__description">
                                    {option.description}
                                </span>
                            )}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
