/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * An output list the build accepts with files it copies as they are: one into the script directory, one into the
 * stylesheet directory.
 */
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export default {
    root: dirname(fileURLToPath(import.meta.url)),
    shared: [],
    outputs: [
        { file: 'shared.js', entry: 'shared/greeting.js', external: [] },
    ],
    copies: [
        { from: 'copied.txt', to: 'vendor/copied.LICENSE', base: 'js' },
        { from: 'copied.txt', to: 'copied.css', base: 'css' },
    ],
};
