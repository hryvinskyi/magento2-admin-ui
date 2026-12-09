/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * An offer a row's menu holds that cannot be taken: the menu keeps its shape from row to row, so an offer this row
 * has no use for stands where it always stands rather than leaving the ones below it to move up under the pointer.
 *
 * It is in the menu and it does nothing: it cannot be pressed, and the keys that walk the menu pass over it. It is
 * still a control of the menu, so whoever reads the screen rather than sees it is told the offer is there and is
 * unavailable.
 */
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, fireEvent, screen } from '@testing-library/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { MenuButton } from '@hryvinskyi/admin-ui';
import { renderWithKit } from '../../test/support/kit.tsx';

afterEach(cleanup);

/** A row's menu whose first and third offers cannot be taken, as the first row of a list cannot be moved up. */
function RowMenu({ chosen }: { readonly chosen: string[] }): JSX.Element {
    const [open, setOpen] = useState(false);
    return (
        <MenuButton
            label="More for Bags"
            menuLabel="Bags"
            open={open}
            onOpenChange={setOpen}
            actions={[
                { key: 'up', label: 'Move up', icon: 'arrow_upward', disabled: true, onSelect: () => chosen.push('up') },
                { key: 'down', label: 'Move down', icon: 'arrow_downward', onSelect: () => chosen.push('down') },
                { key: 'copy', label: 'Duplicate', icon: 'content_copy', disabled: true, onSelect: () => chosen.push('copy') },
                { key: 'delete', label: 'Delete', icon: 'delete', tone: 'danger', onSelect: () => chosen.push('delete') },
            ]}
        />
    );
}

const openMenu = (chosen: string[] = []): void => {
    renderWithKit(<RowMenu chosen={chosen} />);
    fireEvent.click(screen.getByRole('button', { name: 'More for Bags' }));
};

const offer = (name: string): HTMLElement => screen.getByRole('menuitem', { name });

describe('an offer of a row\'s menu that cannot be taken', () => {
    it('stands in the menu as a control nobody can press, so the menu keeps its shape and still says the offer is there', () => {
        const chosen: string[] = [];
        openMenu(chosen);

        assert.deepEqual(
            screen.getAllByRole('menuitem').map((item) => item.textContent),
            ['Move up', 'Move down', 'Duplicate', 'Delete'],
            'every offer is in the menu, in its own place'
        );
        assert.equal(offer('Move up').hasAttribute('disabled'), true);
        assert.equal(offer('Move down').hasAttribute('disabled'), false);

        fireEvent.click(offer('Move up'));

        assert.deepEqual(chosen, [], 'pressing it does nothing');
        assert.ok(screen.getByRole('menu'), 'and the menu is still open, nothing having been chosen');
    });

    it('is passed over by the keys that walk the menu, which land on the next offer that can be taken', () => {
        openMenu();

        assert.ok(document.activeElement === offer('Move down'), 'the menu opens on the first offer that can be taken');

        fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowDown' });

        assert.ok(document.activeElement === offer('Delete'), 'the arrow passes over the offer between them');

        fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowUp' });

        assert.ok(document.activeElement === offer('Move down'), 'and back again the other way');

        fireEvent.keyDown(screen.getByRole('menu'), { key: 'Home' });

        assert.ok(document.activeElement === offer('Move down'), 'Home is the first offer that can be taken');

        fireEvent.keyDown(screen.getByRole('menu'), { key: 'End' });

        assert.ok(document.activeElement === offer('Delete'));
    });
});
