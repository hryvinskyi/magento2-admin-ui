/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * A glyph button that opens a short menu of actions for one row (Duplicate, Export, Delete): the button says it opens
 * a menu and whether it is open, the menu is named, and each action is a menu item with its glyph. An action that
 * destroys something is drawn in the error tone.
 *
 * An action may be there and not available: it is drawn in the disabled ink as a button nobody can press, so a menu
 * keeps the same actions in the same order from row to row instead of letting the ones below an action this row has
 * no use for move up under the pointer. It is still a menu item, so whoever reads the screen is told the action is
 * there and unavailable, and it is passed over by everything that takes an action: the keys below walk only the
 * actions that can be taken, and none of the others ever runs.
 *
 * The page holds whether the menu is open, so it can mark the row while it is. Opening moves focus to the first
 * action that can be taken; the arrow keys move between those actions (wrapping), Home and End to the first and the
 * last. Escape closes the menu and gives focus back to the button; Tab, a press outside the menu and choosing an
 * action close it too. A key the menu uses goes no further, so Escape closes the menu and not the window around it.
 * A press outside does nothing but close it: what lies under the pointer takes the next press.
 * Choosing an action closes the menu and gives focus back to the button before the action runs.
 *
 * The open list stands outside the flow of the page, fixed to the window, so a card or a panel that cuts what
 * overflows it cuts no part of the menu; where it stands is worked out from the button's own box each time the
 * window is resized and anything on the page scrolls, since both move the button. The list keeps its place in the
 * component's own markup: the keys, the focus moves, the name the button points at and closing on a press outside
 * all read the one tree.
 */
import type { JSX } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { tabAfterKey } from '../domain/arrow-choice.ts';
import { placeUnder } from '../domain/popover-place.ts';
import { Icon } from './icons.tsx';
import { useElementId } from './kit-context.tsx';
import { spendPress } from './spent-press.ts';

/** One action of the menu. */
export interface MenuAction {
    /** Unique within the menu. */
    readonly key: string;
    /** Translated. */
    readonly label: string;
    readonly icon?: string | undefined;
    /** `danger` for an action that destroys something. */
    readonly tone?: 'neutral' | 'danger' | undefined;
    /** True for an action the menu shows but nobody can take: it is announced and it never runs. */
    readonly disabled?: boolean | undefined;
    readonly onSelect: () => void;
}

export interface MenuButtonProps {
    /** The button's accessible name ("More for Product"); translated. */
    readonly label: string;
    /** The menu's accessible name (the row's name); translated. */
    readonly menuLabel: string;
    readonly actions: readonly MenuAction[];
    readonly open: boolean;
    readonly onOpenChange: (open: boolean) => void;
    /** The button's glyph; three dots when left out. */
    readonly icon?: string | undefined;
    readonly id?: string | undefined;
}

type Close = (giveFocusBack: boolean) => void;

/** Ends a key the menu has used: a window or a list around the menu would act on it a second time. */
const spend = (event: KeyboardEvent): void => {
    event.preventDefault();
    event.stopPropagation();
};

/**
 * What the keys other than the arrows do inside the open menu: Escape closes it and gives focus back. Tab closes it
 * too, and still goes on to whatever is around the menu, which may have a say in where the focus moves.
 */
const MENU_KEYS: ReadonlyMap<string, (event: KeyboardEvent, close: Close) => void> = new Map([
    ['Escape', (event: KeyboardEvent, close: Close): void => {
        spend(event);
        close(true);
    }],
    ['Tab', (_event: KeyboardEvent, close: Close): void => close(false)],
]);

/** The items the keys walk and focus lands on: the actions that can be taken, in the order the menu draws them. */
const itemsOf = (menu: HTMLElement | null): HTMLElement[] =>
    (menu === null ? [] : Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])')));

/** Between the button and the list. */
const GAP = 4;

/**
 * Puts the open list where it belongs around `button`: each box measured once, one pair of offsets written.
 *
 * The list is placed in the window's own coordinates, while `left` and `top` count from its containing block — the
 * window, unless an ancestor of the row is drawn in a box of its own (one that holds its layout together, or is
 * moved, scaled or filtered), which any page around a row may do. Its measured box says where the offsets it
 * carries (none, until the first pair is written) land now, so the pair written is the one it carries plus the way
 * still to go, and the list lands where it is asked to whatever it counts from.
 */
function place(button: HTMLElement, list: HTMLElement, view: Window): void {
    const anchor = button.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    const spot = placeUnder(anchor, box, { width: view.innerWidth, height: view.innerHeight }, GAP);
    const carried = { left: Number.parseFloat(list.style.left) || 0, top: Number.parseFloat(list.style.top) || 0 };

    list.style.left = `${Math.round(carried.left + spot.left - box.left)}px`;
    list.style.top = `${Math.round(carried.top + spot.top - box.top)}px`;
}

export function MenuButton({
    label,
    menuLabel,
    actions,
    open,
    onOpenChange,
    icon = 'more_vert',
    id,
}: MenuButtonProps): JSX.Element {
    const own = useElementId();
    const menuId = `${own}-menu`;
    const root = useRef<HTMLSpanElement>(null);
    const button = useRef<HTMLButtonElement>(null);
    const menu = useRef<HTMLDivElement>(null);
    // Read by the listener, so the latest callback counts rather than the one of the drawing that opened the menu.
    const latest = useRef(onOpenChange);
    latest.current = onOpenChange;

    // Before the page is painted, so the list is never seen anywhere but at its button, and before focus moves into
    // it, so the move scrolls nothing.
    useLayoutEffect(() => {
        const anchor = button.current;
        const list = menu.current;
        const view = root.current?.ownerDocument.defaultView;
        if (!open || anchor === null || list === null || view === null || view === undefined) {
            return undefined;
        }
        const placeIt = (): void => place(anchor, list, view);
        placeIt();
        const following = new AbortController();
        // In the capture phase: what scrolls is an ancestor of the button, not the window, and a scroll of an
        // element does not bubble.
        view.addEventListener('scroll', placeIt, { capture: true, passive: true, signal: following.signal });
        view.addEventListener('resize', placeIt, { passive: true, signal: following.signal });
        return (): void => following.abort();
    }, [open]);

    // Before the page is painted as well, so an open menu misses no key and a closed one spends no press.
    useLayoutEffect(() => {
        if (!open) {
            return undefined;
        }
        itemsOf(menu.current)[0]?.focus();
        const document = root.current?.ownerDocument;
        if (document === undefined) {
            return undefined;
        }
        const outside = (event: Event): void => {
            const target = event.target;
            if (!(target instanceof Node) || root.current?.contains(target) !== true) {
                spendPress(document, event);
                latest.current(false);
            }
        };
        document.addEventListener('pointerdown', outside, true);
        return (): void => document.removeEventListener('pointerdown', outside, true);
    }, [open]);

    const close: Close = (giveFocusBack) => {
        latest.current(false);
        if (giveFocusBack) {
            button.current?.focus();
        }
    };

    const onKeyDown = (event: KeyboardEvent): void => {
        const items = itemsOf(menu.current);
        const keys = items.map((_item, index) => String(index));
        const current = items.findIndex((item) => item === item.ownerDocument.activeElement);
        const next = tabAfterKey(keys, String(Math.max(current, 0)), event.key);
        if (next !== null) {
            spend(event);
            items[Number(next)]?.focus();
            return;
        }
        MENU_KEYS.get(event.key)?.(event, close);
    };

    const choose = (action: MenuAction): void => {
        close(true);
        action.onSelect();
    };

    return (
        <span ref={root} class="hui-menu">
            <button
                ref={button}
                type="button"
                id={id}
                class="hui-menu__button"
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={open ? menuId : undefined}
                onClick={() => onOpenChange(!open)}
            >
                <Icon name={icon} size={20} />
            </button>
            {open ? (
                <div ref={menu} id={menuId} role="menu" class="hui-menu__list" aria-label={menuLabel} onKeyDown={onKeyDown}>
                    {actions.map((action) => (
                        <button
                            key={action.key}
                            type="button"
                            role="menuitem"
                            tabIndex={-1}
                            class="hui-menu__item"
                            data-tone={action.tone ?? 'neutral'}
                            disabled={action.disabled === true}
                            onClick={() => choose(action)}
                        >
                            {action.icon === undefined ? null : <Icon name={action.icon} size={18} />}
                            {action.label}
                        </button>
                    ))}
                </div>
            ) : null}
        </span>
    );
}
