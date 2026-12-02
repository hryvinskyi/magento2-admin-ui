/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The build script, run as `npm run build` runs it, over fixture output lists.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORKSPACE = fileURLToPath(new URL('..', import.meta.url));
const FIXTURES = fileURLToPath(new URL('fixtures/build/', import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), 'admin-ui-kit-build-test-'));
after(() => rmSync(scratch, { recursive: true, force: true }));

interface Run {
    readonly status: number | null;
    readonly output: string;
    readonly out: string;
    readonly cssOut: string;
}

let runs = 0;

function build(entries: string | null): Run {
    const out = join(scratch, `run-${++runs}`);
    const cssOut = join(scratch, `run-${runs}-css`);
    const list = entries === null ? [] : ['--entries', join(FIXTURES, entries)];
    const args = [join(WORKSPACE, 'scripts/build.mjs'), '--out', out, '--css-out', cssOut, ...list];
    const result = spawnSync(process.execPath, args, { cwd: WORKSPACE, encoding: 'utf8' });
    return { status: result.status, output: `${result.stdout}${result.stderr}`, out, cssOut };
}

function filesIn(dir: string): readonly string[] {
    return readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => relative(dir, join(entry.parentPath, entry.name)))
        .sort();
}

describe('the build script', () => {
    it('builds the kit, the UI library\'s three entry points and the colour picker, all sharing one copy of each', () => {
        const run = build(null);

        assert.equal(run.status, 0, run.output);
        assert.deepEqual(filesIn(run.out), [
            'colour-picker-adapter.js',
            'kit.js',
            'vendor/blossom-color-picker.LICENSE',
            'vendor/blossom-color-picker.js',
            'vendor/preact-hooks.js',
            'vendor/preact-jsx-runtime.js',
            'vendor/preact.js',
        ]);
        assert.deepEqual(filesIn(run.cssOut), ['blossom-color-picker.css']);
        const importsOf = (file: string): readonly string[] => [...new Set(
            [...readFileSync(join(run.out, file), 'utf8').matchAll(/from"([^"]+)"/g)].map((match) => match[1] ?? ''),
        )].sort();
        assert.deepEqual(importsOf('kit.js'), ['preact', 'preact/hooks', 'preact/jsx-runtime']);
        assert.deepEqual(importsOf('vendor/preact-hooks.js'), ['preact']);
        assert.deepEqual(importsOf('vendor/preact-jsx-runtime.js'), ['preact']);
        assert.deepEqual(importsOf('vendor/preact.js'), []);
        assert.deepEqual(importsOf('vendor/blossom-color-picker.js'), []);
        assert.deepEqual(importsOf('colour-picker-adapter.js'), []);
    });

    it('builds the colour picker\'s adapter as a module a page without the import map imports and opens a picker with', async () => {
        const run = build(null);
        assert.equal(run.status, 0, run.output);
        writeFileSync(join(run.out, 'package.json'), '{"type":"module"}');

        const adapter: unknown = await import(pathToFileURL(join(run.out, 'colour-picker-adapter.js')).href);
        assert.ok(typeof adapter === 'object' && adapter !== null);
        assert.deepEqual(Object.keys(adapter), ['createColourPicker']);
        const create: unknown = Reflect.get(adapter, 'createColourPicker');
        assert.ok(typeof create === 'function');

        const drawnInto: unknown[] = [];
        const library = {
            BlossomColorPicker: class {
                constructor(host: unknown) {
                    drawnInto.push(host);
                }

                expand(): void {}

                destroy(): void {}
            },
            hexToHsl: () => ({ h: 0, s: 0, l: 0 }),
            lightnessToSliderValue: (lightness: number) => lightness,
        };
        const host = document.createElement('div');
        const picker: unknown = create(() => Promise.resolve(library), () => undefined);
        const open: unknown = typeof picker === 'object' && picker !== null ? Reflect.get(picker, 'open') : undefined;
        assert.ok(typeof open === 'function');
        const opened: unknown = await Reflect.apply(open, picker, [{
            host,
            colour: null,
            onPick: () => undefined,
            onClose: () => undefined,
            signal: new AbortController().signal,
        }]);

        assert.equal(opened, true);
        assert.deepEqual(drawnInto, [host]);
    });

    it('builds each listed output as a minified ES module, the shared specifier left to the import map', () => {
        const run = build('entries-valid.mjs');

        assert.equal(run.status, 0, run.output);
        assert.deepEqual(filesIn(run.out), ['bare.js', 'shared.js', 'vendor/preact.js']);
        const bare = readFileSync(join(run.out, 'bare.js'), 'utf8');
        assert.match(bare, /from"@fixture\/shared"/);
        assert.doesNotMatch(bare, /\n./, 'minified onto one line');
    });

    it('gives identical bytes on every run', () => {
        const first = build('entries-valid.mjs');
        const second = build('entries-valid.mjs');

        assert.equal(first.status, 0, first.output);
        assert.equal(second.status, 0, second.output);
        for (const file of filesIn(first.out)) {
            assert.ok(readFileSync(join(first.out, file)).equals(readFileSync(join(second.out, file))), file);
        }
        assert.deepEqual(filesIn(second.out), filesIn(first.out));
    });

    it('copies each listed file as it is into the directory its base names', () => {
        const run = build('entries-copies.mjs');

        assert.equal(run.status, 0, run.output);
        const source = readFileSync(join(FIXTURES, 'copied.txt'));
        assert.deepEqual(filesIn(run.out), ['shared.js', 'vendor/copied.LICENSE']);
        assert.ok(readFileSync(join(run.out, 'vendor/copied.LICENSE')).equals(source));
        assert.deepEqual(filesIn(run.cssOut), ['copied.css']);
        assert.ok(readFileSync(join(run.cssOut, 'copied.css')).equals(source));
    });

    it('fails on a file to copy that is not there, naming it, and writes nothing', () => {
        const run = build('entries-missing-copy.mjs');

        assert.notEqual(run.status, 0);
        assert.match(run.output, /missing\.txt/);
        assert.equal(existsSync(run.out), false);
        assert.equal(existsSync(run.cssOut), false);
    });

    it('fails on a relative import across the shared boundary, naming it, and writes nothing', () => {
        const run = build('entries-relative.mjs');

        assert.notEqual(run.status, 0);
        assert.match(run.output, /relative\.js imports \.\/shared\/greeting\.js; only bare specifiers are allowed/);
        assert.equal(existsSync(run.out), false);
    });

    it('lets a stand-alone output carry its own copy of a module another output bundles too', () => {
        const run = build('entries-standalone.mjs');

        assert.equal(run.status, 0, run.output);
        assert.deepEqual(filesIn(run.out), ['bare.js', 'other.js']);
        assert.doesNotMatch(readFileSync(join(run.out, 'other.js'), 'utf8'), /from"/, 'imports nothing');
    });

    it('fails on a stand-alone output that leaves a specifier to the import map, naming it, and writes nothing', () => {
        const run = build('entries-standalone-external.mjs');

        assert.notEqual(run.status, 0);
        assert.match(run.output, /other\.js is stand-alone/);
        assert.equal(existsSync(run.out), false);
    });

    it('fails on a module bundled into two outputs, naming it, and writes nothing', () => {
        const run = build('entries-twice.mjs');

        assert.notEqual(run.status, 0);
        assert.match(run.output, /common\.js is bundled into both bare\.js and other\.js/);
        assert.equal(existsSync(run.out), false);
    });
});
