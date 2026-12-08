/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * What a card's head says about what the card holds: the muted line under the title, drawn for the card that was
 * given one and for no other. Both cards stand in one render, so the line's presence and its absence are read from
 * the same page.
 */
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, screen } from '@testing-library/preact';
import { Card } from '@hryvinskyi/admin-ui';
import { renderWithKit } from '../../test/support/kit.tsx';

afterEach(cleanup);

describe('a card\'s head', () => {
    it('draws a line under the title only for a card that was given one', () => {
        const { container } = renderWithKit(
            <div>
                <Card icon="tune" title="card.titled" subtitle="card.subtitle"><p>card.body</p></Card>
                <Card icon="tune" title="card.plain"><p>card.body</p></Card>
            </div>,
        );
        const title = screen.getByText('card.titled');
        const subtitle = screen.getByText('card.subtitle');
        const heading = title.closest('.hui-card__heading');
        assert.ok(heading, 'the title and the line under it stand together in the card\'s heading');
        assert.equal(subtitle.parentElement, heading, 'the line stands beside its title');
        assert.equal(heading.firstElementChild, title, 'the title comes first');
        assert.equal(heading.lastElementChild, subtitle, 'the line follows it');
        assert.ok(subtitle.closest('.hui-card__head'), 'the line is in the head, not in the body');
        assert.equal(container.querySelectorAll('.hui-card__subtitle').length, 1, 'the other card draws no line');
        assert.equal(
            screen.getByText('card.plain').parentElement?.className,
            'hui-card__head',
            'a card given no line keeps its title straight in the head',
        );
    });
});
