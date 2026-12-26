/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * What a modal panel does while it is drawn, a drawer and a dialog alike. Escape and whatever the panel wires `close`
 * to call the one `onClose`, which leaves without saving. On opening, focus moves into the panel and the page behind
 * stops scrolling; while it is open, Tab and Shift+Tab cycle within it, and when the element with the focus is taken
 * out of it, the panel takes the focus, so that the keys go on working. On closing, focus returns to the element that
 * opened it: the element with `returnFocusId` when it is on the page then (found again even when it was drawn anew),
 * else the element that had focus when the panel opened, if it is still on the page.
 */
import type { RefObject } from 'preact';
export interface ModalOptions {
    readonly onClose: () => void;
    readonly returnFocusId?: string | undefined;
}
export interface ModalPanel {
    /** The panel's element, which takes focus: it needs `tabIndex={-1}`. */
    readonly panel: RefObject<HTMLDivElement>;
    readonly onKeyDown: (event: KeyboardEvent) => void;
    readonly close: () => void;
}
export declare function useModal({ onClose, returnFocusId }: ModalOptions): ModalPanel;
