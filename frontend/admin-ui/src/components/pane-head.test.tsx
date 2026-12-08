/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The head of a pane that has taken a list's place, found the way a person finds it: the way back by its accessible
 * name.
 */
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, fireEvent, screen } from '@testing-library/preact';
import { PaneHead } from '@hryvinskyi/admin-ui';
import { renderWithKit } from '../../test/support/kit.tsx';

afterEach(cleanup);

describe('a pane\'s head', () => {
    it('takes the person back when its way back is pressed', () => {
        let back = 0;
        renderWithKit(
            <PaneHead
                onBack={() => { back += 1; }}
                backLabel="pane.back"
                path="pane.path"
                title="pane.title"
                badge="pane.kind"
            />,
        );
        fireEvent.click(screen.getByRole('button', { name: 'pane.back' }));
        assert.equal(back, 1, 'the way back was taken, once');
    });
});
