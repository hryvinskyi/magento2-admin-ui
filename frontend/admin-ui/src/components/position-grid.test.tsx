/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, fireEvent, screen } from '@testing-library/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { PositionGrid, type Position } from '@hryvinskyi/admin-ui';
import { renderWithKit } from '../../test/support/kit.tsx';

afterEach(cleanup);

const NAMES: Readonly<Record<Position, string>> = {
    'top-left': 'Top left',
    'top-center': 'Top centre',
    'top-right': 'Top right',
    'middle-left': 'Middle left',
    middle: 'Middle',
    'middle-right': 'Middle right',
    'bottom-left': 'Bottom left',
    'bottom-center': 'Bottom centre',
    'bottom-right': 'Bottom right',
};

function Place({ disabled }: { readonly disabled?: boolean }): JSX.Element {
    const [value, setValue] = useState<Position>('middle-left');
    return <PositionGrid label="Where the text stands" names={NAMES} value={value} onChange={setValue} disabled={disabled} />;
}

const cell = (name: string): HTMLElement => screen.getByRole('radio', { name });

/** The place is chosen for the eye (its name beside the grid) and for a screen reader (the focused, checked radio). */
function assertStandsAt(name: string): void {
    assert.ok(screen.getByText(name), 'the name stands beside the grid');
    assert.deepEqual(screen.getAllByRole('radio', { checked: true }).map((element) => element.getAttribute('aria-label')), [name]);
    assert.equal(document.activeElement?.getAttribute('aria-label'), name);
    assert.equal(cell(name).tabIndex, 0);
}

describe('PositionGrid', () => {
    it('takes the pressed place, names it beside the grid and gives it the focus', () => {
        renderWithKit(<Place />);
        assert.ok(screen.getByRole('radiogroup', { name: 'Where the text stands' }));
        assert.equal(screen.getAllByRole('radio').length, 9);
        fireEvent.click(cell('Bottom right'));
        assertStandsAt('Bottom right');
    });

    it('goes across and down with the arrows', () => {
        renderWithKit(<Place />);
        fireEvent.keyDown(cell('Middle left'), { key: 'ArrowRight' });
        assertStandsAt('Middle');
        fireEvent.keyDown(cell('Middle'), { key: 'ArrowDown' });
        assertStandsAt('Bottom centre');
    });

    it('locked, keeps its place under a press and an arrow', () => {
        renderWithKit(<Place disabled />);
        fireEvent.click(cell('Top left'));
        fireEvent.keyDown(cell('Middle left'), { key: 'ArrowRight' });
        assert.equal(cell('Middle left').getAttribute('aria-checked'), 'true');
        assert.equal(screen.getByRole('radiogroup').getAttribute('aria-disabled'), 'true');
    });
});
