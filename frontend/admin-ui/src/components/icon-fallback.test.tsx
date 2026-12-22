/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
import assert from 'node:assert/strict';
import { afterEach, it } from 'node:test';
import { cleanup, render } from '@testing-library/preact';
import { Icon } from '@hryvinskyi/admin-ui';
import { createTestGlyphs } from '@hryvinskyi/admin-ui/testing';

afterEach(cleanup);

it('draws the first available glyph in order of name, caller fallback and kit fallback', () => {
    const { Provider, glyphPath } = createTestGlyphs(['lock', 'warning', 'tune'], ['warning']);
    const { container } = render(
        <Provider>
            <Icon name="lock" fallback="warning" filled />
            <Icon name="unknown" fallback="warning" filled />
            <Icon name="unknown" fallback="absent" />
        </Provider>,
    );

    assert.deepEqual(
        [...container.querySelectorAll('path')].map((path) => path.getAttribute('d')),
        [glyphPath('lock'), glyphPath('warning', true), glyphPath('tune')],
    );
});

it('turns the progress glyph when it is the caller fallback', () => {
    const { Provider } = createTestGlyphs(['progress_activity']);
    const { container } = render(<Icon name="unknown" fallback="progress_activity" />, { wrapper: Provider });

    assert.ok(container.querySelector('svg.hui-icon--spin path'));
});
