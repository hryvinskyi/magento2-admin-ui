/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The colour picker every colour field of an island page opens: the library loaded through the page's import map, a
 * failure reported on the console.
 *
 * The first load asks for the library by its bare specifier, which the import map resolves. A browser keeps a failed
 * module fetch in its module map, so an import of the same address fails again without fetching; each later load asks
 * for the address the import map gives the specifier, with `retry=<the number of loads that failed>` in its query,
 * which the browser has not tried yet.
 */
import type * as Library from '@dayflow/blossom-color-picker';
import { createColourPicker, type ColourPicker, type PickerLibrary } from './colour-picker.ts';

/**
 * The library's bare specifier, which the page's import map resolves. It is imported through this name rather than
 * written into the `import()`: a bundler that meets the kit's built module (a page that bundles the kit by path, which
 * its own build refuses) then leaves the import to the page instead of failing to find the library.
 */
const LIBRARY: string = '@dayflow/blossom-color-picker';

/**
 * What the picker imports after `attempt` failed loads: the bare specifier the first time, then the address `resolve`
 * gives it, made its own by the attempt.
 *
 * @param resolve The page's resolution of a bare specifier to an address (`import.meta.resolve`).
 */
export function libraryAddress(attempt: number, resolve: (specifier: string) => string): string {
    if (attempt === 0) {
        return LIBRARY;
    }
    const address = new URL(resolve(LIBRARY));
    address.searchParams.set('retry', String(attempt));
    return address.href;
}

export const colourPicker: ColourPicker = createColourPicker(
    (attempt: number) => import(libraryAddress(attempt, (specifier: string): string => import.meta.resolve(specifier)))
        .then((library: typeof Library): PickerLibrary => library),
    (error: unknown): void => console.error('The colour picker could not be opened.', error),
);
