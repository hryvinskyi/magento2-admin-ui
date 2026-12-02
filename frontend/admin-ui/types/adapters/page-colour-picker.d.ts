/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
import { type ColourPicker } from './colour-picker.ts';
/**
 * What the picker imports after `attempt` failed loads: the bare specifier the first time, then the address `resolve`
 * gives it, made its own by the attempt.
 *
 * @param resolve The page's resolution of a bare specifier to an address (`import.meta.resolve`).
 */
export declare function libraryAddress(attempt: number, resolve: (specifier: string) => string): string;
export declare const colourPicker: ColourPicker;
