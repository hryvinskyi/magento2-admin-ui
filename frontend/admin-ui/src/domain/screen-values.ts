/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * One value for each of the three screens a page is drawn on.
 */

export type Screen = 'desktop' | 'tablet' | 'phone';

export type ByScreen<T> = Readonly<Record<Screen, T>>;

/** The screens from the widest to the narrowest. */
export const SCREENS: readonly Screen[] = Object.freeze(['desktop', 'tablet', 'phone'] as const);
