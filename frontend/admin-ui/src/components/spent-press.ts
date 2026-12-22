/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * Spending a press: what a press did when its pointer went down (closing an open list) is all it does.
 *
 * The browser goes on to move focus and to click what lies under the pointer; both are stopped before the page hears
 * of them. Only this press is spent: the guard ends with its click, and a press that never becomes one (a drag, a
 * touch that turns into a scroll) ends it at the next press or key, so a later click is never lost to it.
 */
const CLICKS = ['click', 'auxclick'] as const;
const ENDINGS = ['pointerdown', 'pointercancel', 'keydown'] as const;

const stop = (event: Event): void => {
    event.preventDefault();
    event.stopImmediatePropagation();
};

/** Spends the press that `pointerDown`, the event being handled on `document`, begins. */
export function spendPress(document: Document, pointerDown: Event): void {
    const guard = new AbortController();
    const options = { capture: true, signal: guard.signal };
    const end = (): void => guard.abort();
    const endAtTheNext = (event: Event): void => {
        if (event !== pointerDown) {
            end();
        }
    };

    document.addEventListener('mousedown', stop, options);
    for (const click of CLICKS) {
        document.addEventListener(click, (event) => {
            stop(event);
            end();
        }, options);
    }
    for (const ending of ENDINGS) {
        document.addEventListener(ending, endAtTheNext, options);
    }
}
