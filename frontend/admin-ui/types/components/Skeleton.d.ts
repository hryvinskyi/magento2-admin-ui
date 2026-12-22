/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * What a card shows while its content loads, drawn in the card's own shape: an optional title bar, a row of bars
 * (each led by a small square, as a list's rows are) at the widths the caller gives, and an optional block (a preview
 * that has not arrived). It draws no text: the region is a busy status named in the caller's words ("Loading the
 * menu"), so a reader hears that something is on its way. Widths are percentages of the card.
 */
import type { JSX } from 'preact';
export interface SkeletonProps {
    /** What assistive technology reads for the region; translated. */
    readonly label: string;
    /** One row for each width, in percent of the card's width. */
    readonly bars: readonly number[];
    /** A title bar above the rows, in percent of the card's width; none draws none. */
    readonly head?: number | undefined;
    /** A block under the rows, in pixels of height; none draws none. */
    readonly block?: number | undefined;
}
export declare function Skeleton({ label, bars, head, block }: SkeletonProps): JSX.Element;
