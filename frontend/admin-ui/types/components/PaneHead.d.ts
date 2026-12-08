/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * The head of a pane: a region that has taken a list's place in its column, showing one thing out of that list — the
 * settings of a part, what may be added. It draws the way back to the list, the trail to what is open above its
 * title, and a badge for the kind of thing it is.
 *
 * It is a head and nothing more: put it at the top of the box that holds the pane's content (a `hui-card`), and give
 * it the words already translated. Pressing the way back calls `onBack` and decides nothing itself — what the column
 * shows next is the caller's.
 */
import type { JSX } from 'preact';
export interface PaneHeadProps {
    /** Leaves the pane; what the column shows instead is the caller's decision. */
    readonly onBack: () => void;
    /** Translated: the accessible name of the way back, which shows only an arrow. */
    readonly backLabel: string;
    /** Translated: the trail to what is open. Left out when there is none. */
    readonly path?: string | undefined;
    /** Translated. */
    readonly title: string;
    /** Translated: what kind of thing is open. */
    readonly badge?: string | undefined;
}
export declare function PaneHead({ onBack, backLabel, path, title, badge }: PaneHeadProps): JSX.Element;
