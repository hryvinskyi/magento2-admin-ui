/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * What the build produces from this workspace: the one list of outputs, and the specifiers every output leaves to
 * the page's import map. An output is either an entry module of the sources or a re-export of a package:
 *
 *   { file: 'kit.js', entry: 'src/index.ts', external: [...the UI library's specifiers] }
 *   { file: 'vendor/preact.js', reexport: 'preact', external: [] }
 *
 * `file` is relative to the output directory, `entry` to this workspace; `external` names the shared specifiers the
 * output imports instead of bundling. A shared specifier that names a `directory` owns the sources in it: a module
 * outside it that reaches into it by a relative path fails the build, because the page would then hold two copies
 * of those sources. An output marked `standalone` is for a page without the import map: it leaves nothing to the
 * map and carries its own copy of what it bundles, which the kit bundles too.
 *
 * The page's import map names each shared output by its file: `kit.js` for the kit, `vendor/*.js` for the UI
 * library's three entry points and for the colour picker. The UI library's hooks and JSX runtime import the library
 * itself through its specifier, so the page holds one copy of it; an island's entry module imports the UI library and
 * the kit through their specifiers. The colour picker is the kit's own: the kit imports it on the first open of a
 * picker, never when it loads, so a page whose colour fields stay closed never fetches it. `colour-picker-adapter.js`
 * is the kit's adapter of that picker on its own, importing nothing, for a page without the import map: it imports
 * the picker's file by its address, through the loader it is given.
 *
 * `copies` lists the files the build writes as they are, beside what it builds: `from` is relative to `root`, `to` to
 * the directory `base` names — `js`, the output directory, or `css`, the stylesheet directory (`--css-out`).
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The UI library's three entry points. */
export const UI_LIBRARY = ['preact', 'preact/hooks', 'preact/jsx-runtime'];

/** The kit's bare specifier. */
export const KIT = '@hryvinskyi/admin-ui';

/** Every specifier an island imports, resolved by the page's import map for every island. */
export const SHARED = [...UI_LIBRARY, KIT];

/** The colour picker's bare specifier: the kit imports it on demand. */
export const COLOUR_PICKER = '@dayflow/blossom-color-picker';

/** The colour picker's package, inside this workspace. */
const PICKER_PACKAGE = 'node_modules/@dayflow/blossom-color-picker';

export default {
    root: resolve(dirname(fileURLToPath(import.meta.url)), '..'),
    tsconfig: 'tsconfig.json',
    shared: [
        { specifier: 'preact' },
        { specifier: 'preact/hooks' },
        { specifier: 'preact/jsx-runtime' },
        { specifier: KIT, directory: 'src' },
        { specifier: COLOUR_PICKER },
    ],
    outputs: [
        { file: 'kit.js', entry: 'src/index.ts', external: [...UI_LIBRARY, COLOUR_PICKER] },
        { file: 'vendor/preact.js', reexport: 'preact', external: [] },
        { file: 'vendor/preact-hooks.js', reexport: 'preact/hooks', external: ['preact'] },
        { file: 'vendor/preact-jsx-runtime.js', reexport: 'preact/jsx-runtime', external: ['preact'] },
        { file: 'vendor/blossom-color-picker.js', reexport: COLOUR_PICKER, external: [] },
        { file: 'colour-picker-adapter.js', entry: 'src/adapters/colour-picker.ts', external: [], standalone: true },
    ],
    copies: [
        { from: `${PICKER_PACKAGE}/LICENSE`, to: 'vendor/blossom-color-picker.LICENSE', base: 'js' },
        { from: `${PICKER_PACKAGE}/dist/styles.css`, to: 'blossom-color-picker.css', base: 'css' },
    ],
};
