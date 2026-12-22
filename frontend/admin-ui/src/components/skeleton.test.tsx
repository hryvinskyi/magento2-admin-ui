/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The placeholder a card shows while its content loads: bars of the widths the caller gives, a title bar and a block,
 * named for assistive technology in the caller's words.
 */
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, screen } from '@testing-library/preact';
import { Skeleton } from '@hryvinskyi/admin-ui';
import { renderWithKit } from '../../test/support/kit.tsx';

afterEach(cleanup);

describe('Skeleton', () => {
    it('draws one bar for each width it is given, each as wide as asked, and nothing else', () => {
        const { container } = renderWithKit(<Skeleton label="Loading" bars={[62, 40, 100]} />);

        const bars = [...container.querySelectorAll<HTMLElement>('.hui-skeleton__bar')];
        assert.deepEqual(bars.map((bar) => bar.style.width), ['62%', '40%', '100%']);
        assert.equal(container.querySelector('.hui-skeleton__head'), null);
        assert.equal(container.querySelector('.hui-skeleton__block'), null);
    });

    it('draws a title bar and a block of the asked height when it is given them', () => {
        const { container } = renderWithKit(<Skeleton label="Loading" bars={[]} head={38} block={420} />);

        assert.equal(container.querySelector<HTMLElement>('.hui-skeleton__head')?.style.width, '38%');
        assert.equal(container.querySelector<HTMLElement>('.hui-skeleton__block')?.style.height, '420px');
        assert.equal(container.querySelectorAll('.hui-skeleton__bar').length, 0);
    });

    it('is a busy region named in the caller\'s words, with no text drawn', () => {
        const { container } = renderWithKit(<Skeleton label="Laden" bars={[50]} />);
        const region = screen.getByRole('status', { name: 'Laden' });

        assert.equal(region.getAttribute('aria-busy'), 'true');
        assert.equal(container.textContent, '');
    });
});
