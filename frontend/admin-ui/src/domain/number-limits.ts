/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * A number a person types and the limits it is held to.
 */

export interface NumberLimits {
    /** The smallest number allowed; no limit when left out. */
    readonly min?: number | undefined;
    /** The largest number allowed; no limit when left out. */
    readonly max?: number | undefined;
}

/** The number itself between the limits, with its fraction; beyond one, that limit. */
export function withinLimits(value: number, { min = -Infinity, max = Infinity }: NumberLimits): number {
    return Math.min(max, Math.max(min, value));
}

/** The number a text stands for; null when it stands for none, as an empty text does. */
export function numberOf(text: string): number | null {
    const value = text.trim() === '' ? Number.NaN : Number(text);
    return Number.isFinite(value) ? value : null;
}
