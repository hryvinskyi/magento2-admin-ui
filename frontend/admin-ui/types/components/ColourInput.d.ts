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
export declare const colourMessageId: (id: string) => string;
export declare function ColourInput({ id, value, onInput, onBlur, disabled, describedBy, label, optional, emptyLabel, fieldName, }: ColourInputProps): JSX.Element;
