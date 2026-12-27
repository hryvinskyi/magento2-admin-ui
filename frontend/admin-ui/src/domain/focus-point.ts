/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The point of a picture that stays in view when the picture is cut to another shape, in whole percents of the
 * picture from its left and its top edge, and how a pointer and the arrow keys move it. It never leaves the picture.
 */

export interface PicturePoint {
    /** Percent from the left edge, 0 to 100. */
    readonly x: number;
    /** Percent from the top edge, 0 to 100. */
    readonly y: number;
}

/** Where the picture lies on the screen; what an element's `getBoundingClientRect` answers is one. */
export interface PictureBox {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
}

const wholePercent = (value: number): number => Math.min(100, Math.max(0, Math.round(value)));

/** The point of the picture under a spot of the screen; null while the picture has no size to measure in. */
export function pointAt(box: PictureBox, clientX: number, clientY: number): PicturePoint | null {
    if (box.width <= 0 || box.height <= 0) {
        return null;
    }
    return {
        x: wholePercent(((clientX - box.left) / box.width) * 100),
        y: wholePercent(((clientY - box.top) / box.height) * 100),
    };
}

/** One percent each way. */
const STEPS: ReadonlyMap<string, PicturePoint> = new Map([
    ['ArrowRight', { x: 1, y: 0 }],
    ['ArrowLeft', { x: -1, y: 0 }],
    ['ArrowDown', { x: 0, y: 1 }],
    ['ArrowUp', { x: 0, y: -1 }],
]);

/** The point one percent further the way an arrow key points; the same one at an edge, null for any other key. */
export function pointAfterKey(point: PicturePoint, key: string): PicturePoint | null {
    const step = STEPS.get(key);
    return step === undefined
        ? null
        : { x: wholePercent(point.x + step.x), y: wholePercent(point.y + step.y) };
}
