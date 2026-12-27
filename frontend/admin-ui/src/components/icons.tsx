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
import { createContext, type ComponentChildren, type JSX } from 'preact';
import { useContext } from 'preact/hooks';
import { EMPTY_GLYPH_LIBRARY, glyphIn, isGlyphName, type GlyphLibrary } from '../domain/glyph-library.ts';

/** The set an icon draws from. */
const OUTLINED = 'material-symbols-outlined';

/** The set a filled icon draws from first. */
const FILLED = 'material-symbols-filled';

/** The view box of a glyph the page did not print, so an empty icon keeps the shape of a drawn one. */
const EMPTY_VIEW_BOX = '0 -960 960 960';

/** A glyph's name. The page decides which names it holds, so any well-formed name is one. */
export type IconName = string;

/**
 * The glyphs that only ever mean "working". Wherever one is drawn — a status tile, a button, a card, a table row — it
 * turns (`hui-icon--spin`), so no caller has to ask for the turn; the stylesheet holds it still for a person who asks
 * the browser for reduced motion.
 */
const TURNING: ReadonlySet<string> = new Set(['progress_activity']);

/** The glyph drawn for a name the page did not print. */
export const FALLBACK_ICON: IconName = 'tune';

/** Whether a name has the form of a glyph name: lower-case words of letters and digits joined by `_` or `-`. */
export function isIconName(name: string): name is IconName {
    return isGlyphName(name);
}

/** The glyphs the kit's own parts draw, which every page of the kit prints, in alphabetical order. */
export const ICON_NAMES: readonly IconName[] = Object.freeze([
    'arrow_back', 'arrow_forward', 'check', 'check_circle', 'chevron_left', 'chevron_right', 'close',
    'desktop_windows', 'edit', 'error', 'expand_less', 'expand_more', 'hourglass_empty', 'info', 'language', 'lock',
    'more_vert', 'open_in_new', 'pause_circle', 'progress_activity', 'refresh', 'search', 'smartphone', 'tablet_mac',
    'tune', 'warning',
]);

/** Checks the name's form only. Use the Icon fallback prop for names the page may not hold. */
export function iconOr(name: string | undefined, fallback: IconName = FALLBACK_ICON): IconName {
    return name !== undefined && isIconName(name) ? name : fallback;
}

const GlyphsContext = createContext<GlyphLibrary>(EMPTY_GLYPH_LIBRARY);

export interface IconsProviderProps {
    /** The glyphs the page printed. */
    readonly library: GlyphLibrary;
    readonly children?: ComponentChildren;
}

/** Gives every icon inside it the page's glyphs. */
export function IconsProvider({ library, children }: IconsProviderProps): JSX.Element {
    return <GlyphsContext.Provider value={library}>{children}</GlyphsContext.Provider>;
}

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

export function Icon({ name, fallback, size = 18, filled = false, label, class: extra }: IconProps): JSX.Element {
    const library = useContext(GlyphsContext);
    const lookup = (candidate: IconName) =>
        (filled ? glyphIn(library, FILLED, candidate) : undefined) ?? glyphIn(library, OUTLINED, candidate);
    let selected = name;
    let glyph = lookup(selected);
    if (glyph === undefined && fallback !== undefined) {
        selected = fallback;
        glyph = lookup(selected);
    }
    const spin = glyph !== undefined && TURNING.has(selected) ? 'hui-icon--spin' : undefined;
    glyph ??= glyphIn(library, OUTLINED, FALLBACK_ICON);
    const className = ['hui-icon', `hui-icon--${size}`, spin, extra].filter((part) => part !== undefined).join(' ');
    const decorative = label === undefined;
    return (
        <svg
            class={className}
            viewBox={glyph?.viewBox ?? EMPTY_VIEW_BOX}
            focusable="false"
            aria-hidden={decorative ? true : undefined}
            role={decorative ? undefined : 'img'}
            aria-label={label}
        >
            {glyph?.paths.map((path, index) => <path key={index} d={path} />)}
        </svg>
    );
}
