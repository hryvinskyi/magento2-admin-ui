/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * The kit's glyphs as inline SVG, drawn from the glyphs the page printed, so the admin loads no icon font and the
 * kit's bundle carries no drawing.
 *
 * The admin page prints the glyphs its modules declare (the island document's `kit.icons`), and the island start
 * hands them to every icon through the `IconsProvider`. An icon draws its name from the outlined set; a filled one
 * draws from the filled set and, when the page printed no filled variant, from the outlined set. For a missing
 * name the icon tries the caller's fallback, then the kit's. Without a matching glyph or outside a provider,
 * the icon keeps its place and draws nothing.
 *
 * A glyph is decorative (hidden from assistive technology) unless it is given a label; then it is announced as an
 * image with that label. The progress glyph turns wherever it is drawn.
 */
import { type ComponentChildren, type JSX } from 'preact';
import { type GlyphLibrary } from '../domain/glyph-library.ts';
/** A glyph's name. The page decides which names it holds, so any well-formed name is one. */
export type IconName = string;
/** The glyph drawn for a name the page did not print. */
export declare const FALLBACK_ICON: IconName;
/** Whether a name has the form of a glyph name: lower-case words of letters and digits joined by `_` or `-`. */
export declare function isIconName(name: string): name is IconName;
/** The glyphs the kit's own parts draw, which every page of the kit prints, in alphabetical order. */
export declare const ICON_NAMES: readonly IconName[];
/** Checks the name's form only. Use the Icon fallback prop for names the page may not hold. */
export declare function iconOr(name: string | undefined, fallback?: IconName): IconName;
export interface IconsProviderProps {
    /** The glyphs the page printed. */
    readonly library: GlyphLibrary;
    readonly children?: ComponentChildren;
}
/** Gives every icon inside it the page's glyphs. */
export declare function IconsProvider({ library, children }: IconsProviderProps): JSX.Element;
/** Rendered sizes in pixels; each has its own class in the admin UI kit's stylesheet. */
export type IconSize = 14 | 16 | 18 | 20 | 22 | 24 | 26 | 28 | 30;
export interface IconProps {
    /** A glyph name; a name the page did not print draws the fallback glyph. */
    readonly name: string;
    /** A glyph to try before the kit's fallback when the page lacks the requested name. */
    readonly fallback?: IconName | undefined;
    readonly size?: IconSize | undefined;
    /** The filled variant, where the page printed one. */
    readonly filled?: boolean | undefined;
    /** Announces the glyph as an image with this text; left out, the glyph is decorative. */
    readonly label?: string | undefined;
    readonly class?: string | undefined;
}
export declare function Icon({ name, fallback, size, filled, label, class: extra }: IconProps): JSX.Element;
