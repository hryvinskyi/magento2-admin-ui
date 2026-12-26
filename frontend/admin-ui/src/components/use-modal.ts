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
import { useEffect, useRef } from 'preact/hooks';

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

/** What can take focus inside the panel, in document order. */
const FOCUSABLE = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'summary',
    '[tabindex]:not([tabindex="-1"])',
].join(', ');

/** Keeps Tab and Shift+Tab within the panel, wrapping at either end. */
function keepFocusInside(event: KeyboardEvent, panel: HTMLElement): void {
    const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items[0];
    const last = items[items.length - 1];
    const active = panel.ownerDocument.activeElement;
    if (first === undefined || last === undefined) {
        event.preventDefault();
        panel.focus();
        return;
    }
    const wrapTo = event.shiftKey
        ? (active === first || active === panel ? last : null)
        : (active === last ? first : null);
    if (wrapTo !== null) {
        event.preventDefault();
        wrapTo.focus();
    }
}

/** What each key does inside the open panel. */
const KEYS: ReadonlyMap<string, (event: KeyboardEvent, panel: HTMLElement, close: () => void) => void> = new Map([
    ['Escape', (event: KeyboardEvent, _panel: HTMLElement, close: () => void): void => {
        event.preventDefault();
        close();
    }],
    ['Tab', (event: KeyboardEvent, panel: HTMLElement): void => keepFocusInside(event, panel)],
]);

/** The element focus returns to: the one with the id when it is on the page, else the opener if it still is. */
function returnTarget(document: Document, id: string | undefined, opener: HTMLElement | null): HTMLElement | null {
    const named = id === undefined ? null : document.getElementById(id);
    if (named !== null) {
        return named;
    }
    return opener !== null && opener.isConnected ? opener : null;
}

export function useModal({ onClose, returnFocusId }: ModalOptions): ModalPanel {
    const panel = useRef<HTMLDivElement>(null);
    // Read when the panel closes, so the latest ones count rather than those of the first drawing.
    const latest = useRef({ onClose, returnFocusId });
    latest.current = { onClose, returnFocusId };
    const close = (): void => latest.current.onClose();

    useEffect(() => {
        const element = panel.current;
        if (element === null) {
            return undefined;
        }
        const document = element.ownerDocument;
        const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        element.focus();
        // The browser gives the focus of an element that is gone to the page, where no key reaches the panel.
        const watch = new MutationObserver(() => {
            if (document.activeElement === null || document.activeElement === document.body) {
                element.focus();
            }
        });
        watch.observe(element, { childList: true, subtree: true });
        return (): void => {
            watch.disconnect();
            document.body.style.overflow = overflow;
            // After the drawing that closed the panel is complete: a row drawn anew in it is on the page by then.
            queueMicrotask(() => returnTarget(document, latest.current.returnFocusId, opener)?.focus());
        };
    }, []);

    const onKeyDown = (event: KeyboardEvent): void => {
        const element = panel.current;
        const handle = KEYS.get(event.key);
        if (element !== null && handle !== undefined) {
            handle(event, element, close);
        }
    };

    return { panel, onKeyDown, close };
}
