/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The glyphs a test gives its icons, as the kit's test entry provides them: each glyph a test names draws a path of
 * its own, the provider hands them to the icons inside it, and a name the test never listed fails the test rather
 * than letting an icon draw the fallback.
 */
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, render } from '@testing-library/preact';
import { Icon } from '@hryvinskyi/admin-ui';
import { createTestGlyphs } from './testing.ts';

afterEach(cleanup);

describe('The test glyphs', () => {
    it('draw each name with a path of its own, and a filled name with another path than its outlined one', () => {
        const glyphs = createTestGlyphs(['web', 'inventory', 'check_circle'], ['check_circle']);

        const paths = [glyphs.glyphPath('web'), glyphs.glyphPath('inventory'), glyphs.glyphPath('check_circle')];
        assert.equal(new Set(paths).size, 3, 'two names never share a glyph');
        assert.notEqual(glyphs.glyphPath('check_circle', true), glyphs.glyphPath('check_circle'));
    });

    it('reach the icons inside their provider, drawn as the path the helper names', () => {
        const glyphs = createTestGlyphs(['web', 'inventory']);

        const { container } = render(<Icon name="inventory" />, { wrapper: glyphs.Provider });

        assert.equal(container.querySelector('path')?.getAttribute('d'), glyphs.glyphPath('inventory'));
        assert.notEqual(container.querySelector('path')?.getAttribute('d'), glyphs.glyphPath('web'));
    });

    it('fail the test for a name that was not listed, outlined or filled, instead of drawing the fallback', () => {
        const glyphs = createTestGlyphs(['web'], ['error']);

        assert.throws(() => glyphs.glyphPath('inventory'), /inventory/);
        assert.throws(() => glyphs.glyphPath('web', true), /web/);
        assert.throws(() => glyphs.glyphPath('error'), /error/);
    });
});
