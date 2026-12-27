/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pointAfterKey, pointAt } from '@hryvinskyi/admin-ui';

const BOX = { left: 100, top: 50, width: 300, height: 200 };

describe('pointAt', () => {
    it('is the whole percent of the picture under the pointer, from its left and its top', () => {
        assert.deepEqual(pointAt(BOX, 201, 171), { x: 34, y: 61 });
    });

    it('never leaves the picture', () => {
        assert.deepEqual(pointAt(BOX, 99, 251), { x: 0, y: 100 });
        assert.deepEqual(pointAt(BOX, 401, 49), { x: 100, y: 0 });
    });

    it('is no point while the picture has no size', () => {
        assert.equal(pointAt({ left: 0, top: 0, width: 300, height: 0 }, 10, 0), null);
    });
});

describe('pointAfterKey', () => {
    const POINT = { x: 40, y: 60 };

    it('moves one percent the way the arrow points', () => {
        assert.deepEqual(pointAfterKey(POINT, 'ArrowRight'), { x: 41, y: 60 });
        assert.deepEqual(pointAfterKey(POINT, 'ArrowLeft'), { x: 39, y: 60 });
        assert.deepEqual(pointAfterKey(POINT, 'ArrowDown'), { x: 40, y: 61 });
        assert.deepEqual(pointAfterKey(POINT, 'ArrowUp'), { x: 40, y: 59 });
    });

    it('stays at the edge of the picture', () => {
        assert.deepEqual(pointAfterKey({ x: 100, y: 60 }, 'ArrowRight'), { x: 100, y: 60 });
        assert.deepEqual(pointAfterKey({ x: 40, y: 0 }, 'ArrowUp'), { x: 40, y: 0 });
    });

    it('goes to whole percents from a point that has a fraction', () => {
        assert.deepEqual(pointAfterKey({ x: 33.4, y: 60 }, 'ArrowRight'), { x: 34, y: 60 });
    });

    it('leaves every other key to the page', () => {
        assert.equal(pointAfterKey(POINT, 'Enter'), null);
    });
});
