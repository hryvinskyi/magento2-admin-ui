/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * Whether an element can still be seen: some part of it lies inside the viewport and inside every ancestor that
 * scrolls what overflows it (`overflow` `auto`, `scroll` or `overlay` on either axis). An element whose edge only
 * touches the edge of one of them is out of sight.
 */

const SCROLLS: ReadonlySet<string> = new Set(['auto', 'scroll', 'overlay']);

interface Frame {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
}

function scrollingAncestors(element: HTMLElement): readonly HTMLElement[] {
    const view = element.ownerDocument.defaultView;
    const found: HTMLElement[] = [];
    if (view === null) {
        return found;
    }
    for (let node = element.parentElement; node !== null; node = node.parentElement) {
        const style = view.getComputedStyle(node);
        if (SCROLLS.has(style.overflowX) || SCROLLS.has(style.overflowY)) {
            found.push(node);
        }
    }
    return found;
}

/** Whether the two share an area. */
function overlaps(box: Frame, frame: Frame): boolean {
    return box.left < frame.left + frame.width
        && frame.left < box.left + box.width
        && box.top < frame.top + frame.height
        && frame.top < box.top + box.height;
}

/**
 * Finds the ancestors of `element` that scroll once, now, and returns a check that measures the element, the
 * viewport and those ancestors each time it runs.
 */
export function watchSight(element: HTMLElement): () => boolean {
    const ancestors = scrollingAncestors(element);
    return (): boolean => {
        const view = element.ownerDocument.defaultView;
        const box = element.getBoundingClientRect();
        const viewport: Frame = { left: 0, top: 0, width: view?.innerWidth ?? 0, height: view?.innerHeight ?? 0 };
        return overlaps(box, viewport) && ancestors.every((ancestor) => overlaps(box, ancestor.getBoundingClientRect()));
    };
}
