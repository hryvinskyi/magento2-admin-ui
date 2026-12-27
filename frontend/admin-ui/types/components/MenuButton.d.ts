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
export declare function MenuButton({ label, menuLabel, actions, open, onOpenChange, icon, id, }: MenuButtonProps): JSX.Element;
