/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * Where a popover stands when it hangs off the thing that opened it: under it while the window has room for the
 * whole popover there, over it when the window has not and has room above, and never past the window's right edge.
 * Its right edge is the anchor's, so the two read as one part.
 *
 * Every number is in the window's own coordinates, the way a box is measured. The arithmetic alone lives here, so
 * its cases hold without a layout to draw them.
 */

/** How wide and how high something is. */
export interface Size {
    readonly width: number;
    readonly height: number;
}

/** Where something is and how big it is, in the window's coordinates. */
export interface Box extends Size {
    readonly left: number;
    readonly top: number;
}

/** Where a popover's top left corner goes, in the window's coordinates. */
export interface Spot {
    readonly left: number;
    readonly top: number;
}

/** Where a popover of `popover`'s size goes to hang off `anchor` in a window of `view`'s size, `gap` between them. */
export function placeUnder(anchor: Box, popover: Size, view: Size, gap: number): Spot {
    const under = anchor.top + anchor.height + gap;
    const over = anchor.top - gap - popover.height;
    const roomUnder = under + popover.height <= view.height;
    const roomOver = over >= 0;

    return {
        left: Math.min(anchor.left + anchor.width, view.width) - popover.width,
        top: roomUnder || !roomOver ? under : over,
    };
}
