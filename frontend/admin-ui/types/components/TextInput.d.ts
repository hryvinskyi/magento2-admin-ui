/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * Text controls: a text input (monospace for identifiers), which also takes a number or a date, and a secret input
 * that never shows a stored secret.
 *
 * A number is handed on as typed while it is within its limits, an emptied field as `''`. What is typed on the way to
 * a number — beyond a limit, or no number yet — stays in the field and is held back; on leaving the field, a number
 * beyond a limit becomes that limit, and the field shows the caller's value again. A date is the browser's own date
 * field: its value is `YYYY-MM-DD`, or `''` while none is set.
 *
 * The secret input is told only whether a secret is stored, never the secret. A stored secret shows as a mask the
 * input holds in place of any value, and offers Replace, which starts typing a new one; either way a note says the
 * value is stored encrypted. While a new one is typed over a stored one, "Keep the stored secret" takes the
 * replacement back. Whatever is typed is the caller's to send; the input never reads anything back.
 */
import type { JSX } from 'preact';
/** 90 (76 for a number), 240 or 340 pixels, the whole row, or as wide as the content. */
export type ControlWidth = 'short' | 'medium' | 'long' | 'full' | 'auto';
export interface TextInputProps {
    readonly id: string;
    readonly value: string;
    readonly onInput: (value: string) => void;
    /** Leaving the field: where a field marks itself touched. */
    readonly onBlur?: (() => void) | undefined;
    readonly disabled?: boolean | undefined;
    readonly invalid?: boolean | undefined;
    readonly describedBy?: string | undefined;
    readonly placeholder?: string | undefined;
    /** Monospace, for identifiers and addresses. */
    readonly mono?: boolean | undefined;
    readonly width?: ControlWidth | undefined;
    /** A unit after the input ("days"); translated. */
    readonly suffix?: string | undefined;
    /** The accessible name when no label element names the input. */
    readonly label?: string | undefined;
    readonly type?: 'text' | 'search' | 'number' | 'date' | undefined;
    /** The smallest number allowed; for a number. */
    readonly min?: number | undefined;
    /** The largest number allowed; for a number. */
    readonly max?: number | undefined;
    /** How far the field's arrows move a number; a number between two steps can still be typed. */
    readonly step?: number | undefined;
}
export declare function TextInput({ type, onInput, onBlur, ...input }: TextInputProps): JSX.Element;
export interface SecretInputProps {
    readonly id: string;
    /** Whether a secret is stored on the server. */
    readonly stored: boolean;
    /** The replacement being typed; null while nothing is typed over the stored secret (or none was started). */
    readonly replacement: string | null;
    /** The replacement text; `''` starts a replacement of a stored secret. */
    readonly onReplace: (text: string) => void;
    /** Takes a replacement back, keeping the stored secret; offered only while a stored one is being replaced. */
    readonly onKeep: () => void;
    readonly onBlur?: (() => void) | undefined;
    readonly disabled?: boolean | undefined;
    readonly invalid?: boolean | undefined;
    readonly describedBy?: string | undefined;
    readonly width?: ControlWidth | undefined;
}
export declare function SecretInput({ id, stored, replacement, onReplace, onKeep, onBlur, disabled, invalid, describedBy, width, }: SecretInputProps): JSX.Element;
