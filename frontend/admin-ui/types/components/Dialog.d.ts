/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * A panel in the middle of the page, over a scrim: a modal dialog named by its title. It behaves like the drawer does:
 * Escape, a click on the scrim and Close leave without saving, focus stays inside while it is open and goes back on
 * closing.
 *
 * `alert` asks before something that cannot be taken back: 480 px wide, announced as an alert, without a head line,
 * its actions at the right end and no Close of its own, so one of the actions has to leave. Any other dialog shows
 * something of a size a drawer cannot hold: its head (a glyph's tile, the title, a line under it, Close), its bar and
 * its footer stay in place while the body scrolls. A page sets its width through `--hui-dialog-width`.
 */
import type { ComponentChildren, JSX } from 'preact';
export interface DialogProps {
    /** Names the dialog; translated. */
    readonly title: string;
    /** `code` sets the title in monospace, for a file name or an identifier. */
    readonly titleStyle?: 'text' | 'code' | undefined;
    /** Asks before something that cannot be taken back. */
    readonly alert?: boolean | undefined;
    /** The glyph in the head's tile; not drawn in an alert. */
    readonly icon?: string | undefined;
    /** A line under the title; translated. Not drawn in an alert. */
    readonly subtitle?: ComponentChildren | undefined;
    /** A row between the head and the body that stays in place: a choice of views, a note. */
    readonly bar?: ComponentChildren | undefined;
    /** Escape, the scrim and Close: leave without doing anything. */
    readonly onClose: () => void;
    /** The footer. In an alert the actions run from the gentlest to the one that cannot be taken back. */
    readonly actions: ComponentChildren;
    /** The id of the element focus returns to on closing. */
    readonly returnFocusId?: string | undefined;
    readonly children: ComponentChildren;
}
export declare function Dialog({ title, titleStyle, alert, icon, subtitle, bar, onClose, actions, returnFocusId, children, }: DialogProps): JSX.Element;
