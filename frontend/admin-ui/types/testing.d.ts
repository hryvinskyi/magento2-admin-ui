/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * The kit's test entry, published to the tests of the kit and of every package built on it as
 * `@hryvinskyi/admin-ui/testing`: the glyphs a page would print for the icons a test draws, made from the names the
 * test lists.
 *
 * It is no part of any browser file. The build reads `src/index.ts` and nothing in it reaches this module, so the
 * helper is never bundled and never published to a page; the tests of a package load it from the kit's sources, and
 * type-check it against `types/testing.d.ts`. It reaches the kit only through the kit's own specifier, so a test
 * process holds one copy of the icons: the one the code under test draws with.
 */
import { type ComponentChildren, type FunctionComponent } from 'preact';
import { type GlyphLibrary } from '@hryvinskyi/admin-ui';
/** The glyphs of one test: the library a page would print, a provider that gives it to the icons, and a way to tell the glyphs apart. */
export interface TestGlyphs {
    readonly library: GlyphLibrary;
    /** Gives every icon inside it the library; a Testing Library `wrapper`, or a part of one. */
    readonly Provider: FunctionComponent<{
        readonly children?: ComponentChildren;
    }>;
    /**
     * The path an icon draws for a name among these glyphs, to tell which glyph an element holds. A name that was not
     * listed (as a filled glyph when `filled`) fails the test: an icon would draw the fallback for it, and a
     * comparison against that would pass for the wrong reason.
     */
    glyphPath(name: string, filled?: boolean): string;
}
/**
 * Glyphs for the names a test draws and compares: every name is outlined and drawn as `M<n> 0h1Z`; the names listed as
 * `filledNames` are also printed filled, drawn as `M<n> 1h1Z`, so a filled icon differs from its outlined one.
 */
export declare function createTestGlyphs(names: readonly string[], filledNames?: readonly string[]): TestGlyphs;
