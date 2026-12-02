/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * A colour typed as `#` and six digits, with a swatch beside it. The swatch shows the colour only once the text is
 * one; until then it shows a hatched blank. Anything else marks the input invalid and shows the kit's message under
 * it, linked as its description. The check is feedback while typing; the server that stores the colour checks it
 * again, and what it keeps is the authority.
 *
 * The swatch is also the button that opens a colour picker over it; a colour picked there is handed on in
 * lower case, as if typed. The picker is drawn at the swatch outside the flow of the page, so a card or a scrolling
 * panel around the field does not cut it, and it follows the swatch while the page scrolls or resizes. Escape (on the
 * swatch or in the picker) or a press outside the picker closes it, and pressing the swatch again does too; focus then
 * stays on or returns to the swatch, and the Escape that closed the picker closes nothing around it. The picker keeps
 * its bloom inside the viewport when it opens, not while it follows the swatch; so once a scroll or a resize takes the
 * swatch out of sight (out of the viewport, or out of a panel around it that scrolls), the picker closes, and focus is
 * left where it is, since moving it to the swatch would scroll the page back. The picker library is
 * loaded on an open; until it arrives, or when it cannot be loaded or cannot draw, the picker stays closed and the
 * text input is the way to enter a colour.
 *
 * The swatch's accessible name is "Pick a colour", or names the field when `fieldName` is given ("Pick a colour for
 * Banner background"), so the colour inputs of one form are told apart.
 *
 * An optional colour may be empty: empty is then a valid value, with no message, and the input shows `emptyLabel`
 * while it is empty (what the empty value stands for, such as a colour that comes from elsewhere). A value that is
 * neither empty nor a colour is still invalid. An optional colour that holds a value ends in a button that clears it.
 * A disabled input disables its picker and its clear button too, and closes a picker that is open.
 */
import type { JSX } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { watchSight } from '../adapters/in-sight.ts';
import { colourPicker } from '../adapters/page-colour-picker.ts';
import { parseHexColour } from '../domain/hex-colour.ts';
import { Button } from './Button.tsx';
import { Icon } from './icons.tsx';
import { useKit } from './kit-context.tsx';

export interface ColourInputProps {
    readonly id: string;
    readonly value: string;
    readonly onInput: (value: string) => void;
    readonly onBlur?: (() => void) | undefined;
    readonly disabled?: boolean | undefined;
    readonly describedBy?: string | undefined;
    /** The accessible name when no label element names the input. */
    readonly label?: string | undefined;
    /** Empty is a valid value, and a value can be cleared. */
    readonly optional?: boolean | undefined;
    /** The input's placeholder while it is empty: what the empty value stands for. */
    readonly emptyLabel?: string | undefined;
    /** The field's name as a person reads it, named by the picker button's accessible name. */
    readonly fieldName?: string | undefined;
}

/** The id of a colour input's message, from the input's id. */
export const colourMessageId = (id: string): string => `${id}-colour`;

/** Puts the picker's host on the centre of the swatch, in the viewport's coordinates. */
function placeAt(host: HTMLElement, swatch: HTMLElement): void {
    const box = swatch.getBoundingClientRect();
    host.style.left = `${box.left + box.width / 2}px`;
    host.style.top = `${box.top + box.height / 2}px`;
}

export function ColourInput({
    id,
    value,
    onInput,
    onBlur,
    disabled = false,
    describedBy,
    label,
    optional = false,
    emptyLabel,
    fieldName,
}: ColourInputProps): JSX.Element {
    const { t } = useKit().translator;
    const colour = parseHexColour(value);
    const empty = value.trim() === '';
    const invalid = colour === null && !(optional && empty);
    const described = [describedBy, invalid ? colourMessageId(id) : undefined]
        .filter((part) => part !== undefined);

    const [open, setOpen] = useState(false);
    const host = useRef<HTMLDivElement>(null);
    const pickButton = useRef<HTMLButtonElement>(null);
    const session = useRef<AbortController | null>(null);
    /** The newest `onInput`, for a picker opened while an older one was current. */
    const handOn = useRef(onInput);
    handOn.current = onInput;

    const close = (): void => {
        session.current?.abort();
        session.current = null;
        setOpen(false);
    };

    /** The person closed the picker inside it: focus goes back to the swatch rather than to the page. */
    const closedByPerson = (): void => {
        const focused = document.activeElement;
        const focusInside = focused === null || focused === document.body || host.current?.contains(focused) === true;
        close();
        if (focusInside) {
            pickButton.current?.focus();
        }
    };

    const openPicker = (): void => {
        const element = host.current;
        const swatch = pickButton.current;
        if (element === null || swatch === null) {
            return;
        }
        const controller = new AbortController();
        session.current = controller;
        setOpen(true);
        placeAt(element, swatch);
        const inSight = watchSight(swatch);
        const follow = (): void => {
            if (inSight()) {
                placeAt(element, swatch);
            } else if (session.current === controller) {
                close();
            }
        };
        window.addEventListener('scroll', follow, { capture: true, passive: true, signal: controller.signal });
        window.addEventListener('resize', follow, { passive: true, signal: controller.signal });
        void colourPicker.open({
            host: element,
            colour,
            onPick: (picked) => handOn.current(picked),
            onClose: closedByPerson,
            signal: controller.signal,
        }).then((drawn) => {
            if (!drawn && session.current === controller) {
                close();
            }
        });
    };

    useEffect(() => () => session.current?.abort(), []);

    useEffect(() => {
        if (disabled && session.current !== null) {
            close();
        }
    }, [disabled]);

    return (
        <div class="hui-colour">
            <div class="hui-input-row">
                <button
                    ref={pickButton}
                    type="button"
                    class="hui-colour__swatch"
                    data-empty={colour === null ? 'true' : 'false'}
                    style={colour === null ? undefined : { backgroundColor: colour }}
                    aria-label={fieldName === undefined ? t('kit.colour.pick') : t('kit.colour.pickFor', fieldName)}
                    aria-expanded={open}
                    disabled={disabled}
                    onPointerDown={(event) => {
                        // A press on the swatch of an open picker closes it here, not as a press outside the picker.
                        if (open) {
                            event.stopPropagation();
                        }
                    }}
                    onClick={() => (open ? close() : openPicker())}
                    onKeyDown={(event) => {
                        if (open && event.key === 'Escape') {
                            event.preventDefault();
                            event.stopPropagation();
                            close();
                            event.currentTarget.focus();
                        }
                    }}
                />
                <input
                    id={id}
                    type="text"
                    class="hui-input hui-input--mono hui-colour__input"
                    value={value}
                    disabled={disabled}
                    placeholder={emptyLabel}
                    aria-invalid={invalid}
                    aria-describedby={described.length === 0 ? undefined : described.join(' ')}
                    aria-label={label}
                    spellcheck={false}
                    autocomplete="off"
                    onInput={(event) => onInput(event.currentTarget.value)}
                    onBlur={onBlur}
                />
                {!optional || empty ? null : (
                    <Button variant="link" disabled={disabled} onClick={() => onInput('')}>
                        {t('kit.colour.clear')}
                    </Button>
                )}
            </div>
            <div ref={host} class="hui-colour__picker" />
            {!invalid ? null : (
                <div id={colourMessageId(id)} class="hui-field__error">
                    <Icon name="error" size={16} filled />
                    {t('kit.colour.invalid')}
                </div>
            )}
        </div>
    );
}
