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
import { useState } from 'preact/hooks';
import { numberOf, withinLimits } from '../domain/number-limits.ts';
import { Button } from './Button.tsx';
import { Icon } from './icons.tsx';
import { useKit } from './kit-context.tsx';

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

type InputType = NonNullable<TextInputProps['type']>;

/** The input itself, whose events hand on the element, for the kinds of input to read. */
interface InputRowProps extends Omit<TextInputProps, 'onInput' | 'onBlur'> {
    readonly type: InputType;
    readonly onInput: (input: HTMLInputElement) => void;
    readonly onBlur?: ((input: HTMLInputElement) => void) | undefined;
}

const inputClass = (width: ControlWidth, mono: boolean): string =>
    `hui-input hui-input--${width}${mono ? ' hui-input--mono' : ''}`;

function InputRow({
    id,
    value,
    onInput,
    onBlur,
    disabled = false,
    invalid = false,
    describedBy,
    placeholder,
    mono = false,
    width = 'long',
    suffix,
    label,
    type,
    min,
    max,
    step,
}: InputRowProps): JSX.Element {
    return (
        <div class="hui-input-row">
            <input
                id={id}
                type={type}
                class={inputClass(width, mono)}
                min={min}
                max={max}
                step={step}
                value={value}
                placeholder={placeholder}
                disabled={disabled}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                aria-label={label}
                spellcheck={false}
                autocomplete="off"
                onInput={(event) => onInput(event.currentTarget)}
                onBlur={(event) => onBlur?.(event.currentTarget)}
            />
            {suffix === undefined ? null : <span class="hui-input-row__suffix">{suffix}</span>}
        </div>
    );
}

/** A number input: what is typed is kept while the field is being filled in, and only a number that holds goes on. */
function NumberInput({ value, onInput, onBlur, min, max, ...input }: TextInputProps): JSX.Element {
    const [typed, setTyped] = useState<string | null>(null);
    const limits = { min, max };
    const onTyped = (field: HTMLInputElement): void => {
        setTyped(field.value);
        const next = numberOf(field.value);
        const holds = next === null ? field.value === '' && !field.validity.badInput : withinLimits(next, limits) === next;
        if (holds) {
            onInput(field.value);
        }
    };
    const onLeave = (field: HTMLInputElement): void => {
        const last = typed === null ? null : numberOf(typed);
        if (last !== null && withinLimits(last, limits) !== last) {
            onInput(String(withinLimits(last, limits)));
        }
        if (field.validity.badInput) {
            // The browser answers '' for a text that is no number, so only an assignment takes the text away.
            field.value = '';
        }
        setTyped(null);
        onBlur?.();
    };
    return (
        <InputRow
            {...input}
            type="number"
            min={min}
            max={max}
            value={typed ?? value}
            onInput={onTyped}
            onBlur={onLeave}
        />
    );
}

export function TextInput({ type = 'text', onInput, onBlur, ...input }: TextInputProps): JSX.Element {
    return type === 'number'
        ? <NumberInput {...input} onInput={onInput} onBlur={onBlur} />
        : <InputRow {...input} type={type} onInput={(field) => onInput(field.value)} onBlur={() => onBlur?.()} />;
}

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

export function SecretInput({
    id,
    stored,
    replacement,
    onReplace,
    onKeep,
    onBlur,
    disabled = false,
    invalid = false,
    describedBy,
    width = 'medium',
}: SecretInputProps): JSX.Element {
    const { t } = useKit().translator;
    const note = (
        <span class="hui-input-row__note">
            <Icon name="lock" size={16} />
            {t('kit.secret.stored')}
        </span>
    );
    if (stored && replacement === null) {
        return (
            <div class="hui-input-row">
                <input
                    id={id}
                    type="text"
                    class={`${inputClass(width, true)} hui-input--masked`}
                    value={t('kit.secret.masked')}
                    readOnly
                    disabled={disabled}
                    aria-describedby={describedBy}
                />
                <Button variant="tertiary" icon="edit" disabled={disabled} onClick={() => onReplace('')}>
                    {t('kit.secret.replace')}
                </Button>
                {note}
            </div>
        );
    }
    return (
        <div class="hui-input-row">
            <input
                id={id}
                type="password"
                class={inputClass(width, true)}
                value={replacement ?? ''}
                disabled={disabled}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                autocomplete="new-password"
                onInput={(event) => onReplace(event.currentTarget.value)}
                onBlur={onBlur}
            />
            {stored ? (
                <Button variant="tertiary" disabled={disabled} onClick={onKeep}>{t('kit.secret.keep')}</Button>
            ) : null}
            {note}
        </div>
    );
}
