/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * Finds the ancestors of `element` that scroll once, now, and returns a check that measures the element, the
 * viewport and those ancestors each time it runs.
 */
export declare function watchSight(element: HTMLElement): () => boolean;
