/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * An output list the build refuses: a file to copy that is not there.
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
        { from: 'copied.txt', to: 'copied.css', base: 'css' },
        { from: 'missing.txt', to: 'vendor/missing.LICENSE', base: 'js' },
    ],
};
