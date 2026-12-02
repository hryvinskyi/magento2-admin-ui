/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * Where the page's colour picker loads the library from: the import map's name on the first load, and an address of
 * its own after each failed one, since a browser answers a second import of an address that failed with the same
 * failure, without fetching it again.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { libraryAddress } from './page-colour-picker.ts';

const resolve = (specifier: string): string => `https://static.test/${specifier}/picker.js`;

describe('the address the page\'s colour picker loads the library from', () => {
    const rows: ReadonlyArray<readonly [number, string]> = [
        [0, '@dayflow/blossom-color-picker'],
        [1, 'https://static.test/@dayflow/blossom-color-picker/picker.js?retry=1'],
        [2, 'https://static.test/@dayflow/blossom-color-picker/picker.js?retry=2'],
    ];
    for (const [attempt, address] of rows) {
        it(`after ${attempt} failed loads is ${address}`, () => {
            assert.equal(libraryAddress(attempt, resolve), address);
        });
    }
});
