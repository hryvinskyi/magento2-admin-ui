/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * One value for each screen, in three columns: the desktop, the tablet and the phone, each with its glyph, its name
 * and a control under them. Changing one screen's value leaves the other two as they are.
 *
 * `ScreenValues` draws whatever control the caller gives it (a select of shapes, a switch); `ScreenNumbers` is the
 * same with a number input held to its limits. A control is named by what it sets and its screen ("Items in view,
 * Phone").
 */
import type { ComponentChildren, JSX } from 'preact';
import { type NumberLimits } from '../domain/number-limits.ts';
import { type ByScreen, type Screen } from '../domain/screen-values.ts';
/** What the control of one screen is drawn from. */
export interface ScreenCell<T> {
    readonly screen: Screen;
    /** For the control's element: the screen's caption is its label. */
    readonly id: string;
    /** The control's accessible name: the group's label and the screen's name. */
    readonly label: string;
    readonly value: T;
    readonly disabled: boolean;
    /** The new value of this screen. */
    readonly onChange: (value: T) => void;
}
/** What `ScreenValues` and `ScreenNumbers` share. */
export interface ScreenGroupProps<T> {
    /** Unique on the page; the controls' ids derive from it. */
    readonly id: string;
    /** What the values set ("Items in view"); translated. */
    readonly label: string;
    /** The name of each screen ("Phone"); translated. */
    readonly names: ByScreen<string>;
    readonly value: ByScreen<T>;
    readonly onChange: (value: ByScreen<T>) => void;
    readonly disabled?: boolean | undefined;
    readonly describedBy?: string | undefined;
}
export interface ScreenValuesProps<T> extends ScreenGroupProps<T> {
    /** Draws the control of one screen; `hui-input--full` and `hui-select--full` fill its column. */
    readonly children: (cell: ScreenCell<T>) => ComponentChildren;
}
export declare function ScreenValues<T>({ id, label, names, value, onChange, disabled, describedBy, children, }: ScreenValuesProps<T>): JSX.Element;
export interface ScreenNumbersProps extends ScreenGroupProps<number>, NumberLimits {
    /** How far the arrows of the inputs move a number; a number between two steps can still be typed. */
    readonly step?: number | undefined;
}
export declare function ScreenNumbers({ min, max, step, ...group }: ScreenNumbersProps): JSX.Element;
