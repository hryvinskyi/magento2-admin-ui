/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * A group of buttons of which one is chosen, as one stop of the Tab key: the stop is the chosen button, or the first
 * one within reach while the chosen value is none of them. A key moves the choice as `afterKey` says, and the focus
 * goes with it.
 */
import type { RefCallback } from 'preact';
import { useRef } from 'preact/hooks';

export interface RovingChoiceOptions<V extends string> {
    readonly value: V;
    /** The values that can be chosen now, in the order they are drawn. */
    readonly reachable: readonly V[];
    /** The value a key goes to from the current one; null for a key the group leaves to the page. */
    readonly afterKey: (reachable: readonly V[], current: V, key: string) => V | null;
    readonly onChange: (value: V) => void;
}

export interface RovingChoice<V extends string> {
    /** 0 on the button the Tab key stops at, -1 on the others. */
    readonly tabIndexOf: (value: V) => 0 | -1;
    /** The `ref` of a value's button. */
    readonly refOf: (value: V) => RefCallback<HTMLButtonElement>;
    /** For the group's element. */
    readonly onKeyDown: (event: KeyboardEvent) => void;
    /** Takes the value of a pressed button and moves the focus to it; says nothing when it is the chosen one. */
    readonly choose: (value: V) => void;
}

export function useRovingChoice<V extends string>({
    value,
    reachable,
    afterKey,
    onChange,
}: RovingChoiceOptions<V>): RovingChoice<V> {
    const buttons = useRef(new Map<V, HTMLButtonElement>());
    const stop = reachable.includes(value) ? value : reachable[0];
    const choose = (next: V): void => {
        if (next !== value) {
            onChange(next);
        }
        // Not every browser gives the focus to a button that is pressed with the pointer.
        buttons.current.get(next)?.focus();
    };
    return {
        tabIndexOf: (candidate) => (candidate === stop ? 0 : -1),
        refOf: (candidate) => (element) => {
            if (element === null) {
                buttons.current.delete(candidate);
            } else {
                buttons.current.set(candidate, element);
            }
        },
        onKeyDown: (event) => {
            const next = stop === undefined ? null : afterKey(reachable, stop, event.key);
            if (next !== null) {
                event.preventDefault();
                choose(next);
            }
        },
        choose,
    };
}
