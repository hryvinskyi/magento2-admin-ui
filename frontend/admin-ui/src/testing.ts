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
import { h, render, type ComponentChildren, type FunctionComponent } from 'preact';
import { Icon, IconsProvider, parseGlyphLibrary, type GlyphLibrary } from '@hryvinskyi/admin-ui';

/** The glyphs of one test: the library a page would print, a provider that gives it to the icons, and a way to tell the glyphs apart. */
export interface TestGlyphs {
    readonly library: GlyphLibrary;
    /** Gives every icon inside it the library; a Testing Library `wrapper`, or a part of one. */
    readonly Provider: FunctionComponent<{ readonly children?: ComponentChildren }>;
    /**
     * The path an icon draws for a name among these glyphs, to tell which glyph an element holds. A name that was not
     * listed (as a filled glyph when `filled`) fails the test: an icon would draw the fallback for it, and a
     * comparison against that would pass for the wrong reason.
     */
    glyphPath(name: string, filled?: boolean): string;
}

const VIEW_BOX = '0 -960 960 960';

/** Each name its own one-path glyph: `M<n> <row>h1Z`, where `n` is the name's place in the list and `row` tells the sets apart. */
const glyphsOf = (names: readonly string[], row: number): Record<string, string[]> =>
    Object.fromEntries(names.map((name, index): [string, string[]] => [name, [`M${index} ${row}h1Z`]]));

/**
 * Glyphs for the names a test draws and compares: every name is outlined and drawn as `M<n> 0h1Z`; the names listed as
 * `filledNames` are also printed filled, drawn as `M<n> 1h1Z`, so a filled icon differs from its outlined one.
 */
export function createTestGlyphs(names: readonly string[], filledNames: readonly string[] = []): TestGlyphs {
    const outlined = [...new Set(names)];
    const filled = [...new Set(filledNames)];
    const library = parseGlyphLibrary({
        'material-symbols-outlined': { viewBox: VIEW_BOX, glyphs: glyphsOf(outlined, 0) },
        ...(filled.length === 0 ? {} : { 'material-symbols-filled': { viewBox: VIEW_BOX, glyphs: glyphsOf(filled, 1) } }),
    });
    const Provider: TestGlyphs['Provider'] = ({ children }) => h(IconsProvider, { library }, children);

    return {
        library,
        Provider,
        glyphPath(name: string, isFilled = false): string {
            if (!(isFilled ? filled : outlined).includes(name)) {
                throw new Error(`The test glyphs hold no ${isFilled ? 'filled ' : ''}glyph named ${name}`);
            }
            const scratch = document.createElement('div');
            render(h(Provider, null, h(Icon, { name, filled: isFilled })), scratch);
            const path = scratch.querySelector('path')?.getAttribute('d') ?? null;
            if (path === null) {
                throw new Error(`The icon ${name} drew no path`);
            }
            return path;
        },
    };
}
