/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { positionAfterKey } from '@hryvinskyi/admin-ui';

describe('positionAfterKey', () => {
    it('moves one place across or down, as the arrow points', () => {
        assert.equal(positionAfterKey('middle', 'ArrowRight'), 'middle-right');
        assert.equal(positionAfterKey('middle', 'ArrowLeft'), 'middle-left');
        assert.equal(positionAfterKey('middle', 'ArrowUp'), 'top-center');
        assert.equal(positionAfterKey('middle', 'ArrowDown'), 'bottom-center');
    });

    it('stays at an edge that has no place beyond it', () => {
        assert.equal(positionAfterKey('top-right', 'ArrowRight'), 'top-right');
        assert.equal(positionAfterKey('bottom-left', 'ArrowLeft'), 'bottom-left');
        assert.equal(positionAfterKey('top-right', 'ArrowUp'), 'top-right');
        assert.equal(positionAfterKey('bottom-left', 'ArrowDown'), 'bottom-left');
    });

    it('leaves every other key to the page', () => {
        assert.equal(positionAfterKey('middle', 'Tab'), null);
    });
});
