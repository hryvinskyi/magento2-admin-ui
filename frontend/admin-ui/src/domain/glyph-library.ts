/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The glyphs a page printed for the kit's icons, by icon set and name:
 * `{"<set code>": {"viewBox": "<min-x> <min-y> <width> <height>", "glyphs": {"<name>": ["<path data>", …]}}}`.
 *
 * The page prints only the glyphs its modules declare, never a whole set, so a name the library lacks is ordinary.
 * The library is read strictly: set codes and glyph names have their published form, and every path is SVG path
 * data and nothing else.
 */
import { ContractError, items, keyed, record, text } from './readers.ts';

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

/** The form of a glyph name: lower-case words of letters and digits joined by `_` or `-`. */
const GLYPH_NAME = /^[a-z0-9]+(?:[_-][a-z0-9]+)*$/;
const SET_CODE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VIEW_BOX = /^-?\d+(?:\.\d+)? -?\d+(?:\.\d+)? \d+(?:\.\d+)? \d+(?:\.\d+)?$/;
const PATH_DATA = /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]+$/;

/** Whether a name has the form of a glyph name. */
export const isGlyphName = (raw: string): raw is string => GLYPH_NAME.test(raw);

const GLYPH_NAMES = { guard: isGlyphName, expected: 'a glyph name' };
const SET_CODES = { guard: (raw: string): raw is string => SET_CODE.test(raw), expected: 'an icon set code' };

/** A library that holds no glyph, for a page that printed none. */
export const EMPTY_GLYPH_LIBRARY: GlyphLibrary = new Map();

function readPaths(value: unknown, path: string): readonly string[] {
    const paths = items(value, path, (item, itemPath) => {
        const data = text(item, itemPath);
        if (!PATH_DATA.test(data)) {
            throw new ContractError(itemPath, 'SVG path data');
        }
        return data;
    });
    if (paths.length === 0) {
        throw new ContractError(path, 'one path or more');
    }
    return paths;
}

function readSet(value: unknown, path: string): GlyphSet {
    const fields = record(value, path);
    const viewBox = text(fields['viewBox'], `${path}.viewBox`);
    if (!VIEW_BOX.test(viewBox)) {
        throw new ContractError(`${path}.viewBox`, 'four numbers: min-x min-y width height');
    }
    return { viewBox, glyphs: keyed(fields['glyphs'], `${path}.glyphs`, GLYPH_NAMES, readPaths) };
}

/** Reads the printed library at `path`; the first wrong field throws a `ContractError` naming its path. */
export function readGlyphLibrary(value: unknown, path: string): GlyphLibrary {
    return keyed(value, path, SET_CODES, readSet);
}

/** Reads a library given as a whole value, as a test or a page's own harness builds one. */
export const parseGlyphLibrary = (value: unknown): GlyphLibrary => readGlyphLibrary(value, '$');

/** The glyph of this name in this set of the library, if the page printed it. */
export function glyphIn(library: GlyphLibrary, set: string, name: string): Glyph | undefined {
    const glyphs = library.get(set);
    const paths = glyphs?.glyphs.get(name);
    return glyphs === undefined || paths === undefined ? undefined : { viewBox: glyphs.viewBox, paths };
}
