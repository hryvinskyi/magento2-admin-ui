/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isContractError } from './readers.ts';
import { glyphIn, readGlyphLibrary } from './glyph-library.ts';

const PRINTED = {
    'material-symbols-outlined': {
        viewBox: '0 -960 960 960',
        glyphs: { tune: ['M120-200v-80h240v80H120Z'], expand_more: ['M480-345 240-585l56-56 184 184Z'] },
    },
    lucide: { viewBox: '0 0 24 24', glyphs: { tag: ['M3 9h18', 'M2 12a10 10 0 1 0 20 0Z'] } },
};

function refusedAt(value: unknown, path: string): void {
    assert.throws(() => readGlyphLibrary(value, '$.kit.icons'), (error: unknown) => {
        assert.ok(isContractError(error), `expected a ContractError, got ${String(error)}`);
        assert.equal(error.path, path);
        return true;
    });
}

describe('the glyph library', () => {
    it('finds a glyph by set and name, in its set\'s view box, every path in order', () => {
        const library = readGlyphLibrary(PRINTED, '$.kit.icons');

        assert.deepEqual(glyphIn(library, 'lucide', 'tag'), { viewBox: '0 0 24 24', paths: ['M3 9h18', 'M2 12a10 10 0 1 0 20 0Z'] });
        assert.deepEqual(glyphIn(library, 'material-symbols-outlined', 'expand_more'), {
            viewBox: '0 -960 960 960',
            paths: ['M480-345 240-585l56-56 184 184Z'],
        });
    });

    it('finds nothing for a name its set lacks, a name another set holds, or a set it lacks', () => {
        const library = readGlyphLibrary(PRINTED, '$.kit.icons');

        assert.equal(glyphIn(library, 'material-symbols-outlined', 'lock'), undefined);
        assert.equal(glyphIn(library, 'material-symbols-outlined', 'tag'), undefined);
        assert.equal(glyphIn(library, 'material-symbols-filled', 'tune'), undefined);
    });

    const broken: readonly [string, unknown, string][] = [
        ['a library that is a list', [], '$.kit.icons'],
        ['a set code of another form', { 'Material Symbols': PRINTED.lucide }, '$.kit.icons["Material Symbols"]'],
        ['a set that is no object', { lucide: 'tag' }, '$.kit.icons["lucide"]'],
        ['a view box of three numbers', { lucide: { viewBox: '0 0 24', glyphs: {} } }, '$.kit.icons["lucide"].viewBox'],
        ['glyphs that are a list', { lucide: { viewBox: '0 0 24 24', glyphs: [] } }, '$.kit.icons["lucide"].glyphs'],
        ['a glyph name of another form', { lucide: { viewBox: '0 0 24 24', glyphs: { 'Tag': ['M1 1'] } } }, '$.kit.icons["lucide"].glyphs["Tag"]'],
        ['a glyph that draws nothing', { lucide: { viewBox: '0 0 24 24', glyphs: { tag: [] } } }, '$.kit.icons["lucide"].glyphs["tag"]'],
        ['a path that is no path data', { lucide: { viewBox: '0 0 24 24', glyphs: { tag: ['M1 1', 'url(#x)'] } } }, '$.kit.icons["lucide"].glyphs["tag"][1]'],
    ];
    for (const [name, value, path] of broken) {
        it(`refuses ${name}, naming ${path}`, () => {
            refusedAt(value, path);
        });
    }
});
