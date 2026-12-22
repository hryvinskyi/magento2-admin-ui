/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/** One set's glyphs, each one or more paths drawn in the set's view box. */
export interface GlyphSet {
    readonly viewBox: string;
    readonly glyphs: ReadonlyMap<string, readonly string[]>;
}
/** The sets by their code. */
export type GlyphLibrary = ReadonlyMap<string, GlyphSet>;
/** What a glyph draws: its paths, in its set's view box. */
export interface Glyph {
    readonly viewBox: string;
    readonly paths: readonly string[];
}
/** Whether a name has the form of a glyph name. */
export declare const isGlyphName: (raw: string) => raw is string;
/** A library that holds no glyph, for a page that printed none. */
export declare const EMPTY_GLYPH_LIBRARY: GlyphLibrary;
/** Reads the printed library at `path`; the first wrong field throws a `ContractError` naming its path. */
export declare function readGlyphLibrary(value: unknown, path: string): GlyphLibrary;
/** Reads a library given as a whole value, as a test or a page's own harness builds one. */
export declare const parseGlyphLibrary: (value: unknown) => GlyphLibrary;
/** The glyph of this name in this set of the library, if the page printed it. */
export declare function glyphIn(library: GlyphLibrary, set: string, name: string): Glyph | undefined;
