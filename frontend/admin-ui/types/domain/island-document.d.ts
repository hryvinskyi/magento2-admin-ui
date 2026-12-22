/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * The document the server prints inside an island's root: `{"kit": {"locale": "<code>", "phrases": {…}, "icons":
 * {…}}, "page": <any JSON>}`. The kit's part is read here, strictly — the admin user's locale, the kit's translated
 * phrases and the glyphs the page printed for the kit's icons (`glyph-library.ts`; a page that prints none may leave
 * `icons` out); the page's part belongs to the page, so it is handed on as it came, for the page's own parser to read.
 */
import { type GlyphLibrary } from './glyph-library.ts';
/** What the kit needs to word its components. */
export interface KitDocument {
    /** The admin user's interface locale (`en_US`). */
    readonly locale: string;
    /** The kit's phrases, translated, by key. */
    readonly phrases: ReadonlyMap<string, string>;
    /** The glyphs the page printed for the kit's icons. */
    readonly icons: GlyphLibrary;
}
export interface IslandDocument {
    readonly kit: KitDocument;
    /** The page's own part, unread. */
    readonly page: unknown;
}
/** Reads a parsed document; the first wrong field throws a `ContractError` naming its path. */
export declare function parseIslandDocument(value: unknown): IslandDocument;
