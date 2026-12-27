/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { numberOf, withinLimits } from '@hryvinskyi/admin-ui';

const LIMITS = { min: 1, max: 8 };

describe('withinLimits', () => {
    it('is the nearest limit for a number beyond one', () => {
        assert.equal(withinLimits(8.5, LIMITS), 8);
        assert.equal(withinLimits(0.5, LIMITS), 1);
    });

    it('keeps the fraction of a number between them', () => {
        assert.equal(withinLimits(2.4, LIMITS), 2.4);
    });

    it('leaves a side without a limit open', () => {
        assert.equal(withinLimits(500, { min: 1 }), 500);
        assert.equal(withinLimits(-500, { max: 8 }), -500);
    });
});

describe('numberOf', () => {
    it('tells a number from a text that is none, the empty one too', () => {
        assert.equal(numberOf('1.3'), 1.3);
        assert.equal(numberOf(''), null);
        assert.equal(numberOf('1e999'), null);
    });
});
