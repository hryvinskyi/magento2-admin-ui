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
/** The point of the picture under a spot of the screen; null while the picture has no size to measure in. */
export declare function pointAt(box: PictureBox, clientX: number, clientY: number): PicturePoint | null;
/** The point one percent further the way an arrow key points; the same one at an edge, null for any other key. */
export declare function pointAfterKey(point: PicturePoint, key: string): PicturePoint | null;
