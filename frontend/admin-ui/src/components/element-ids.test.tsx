/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/** The ids the components give their elements, where a page and a window over it are two trees in one document. */
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, screen } from '@testing-library/preact';
import type { JSX } from 'preact';
import { Dialog, Drawer, MenuButton } from '@hryvinskyi/admin-ui';
import { renderWithKit, testKit } from '../../test/support/kit.tsx';

afterEach(() => {
    cleanup();
    document.body.style.overflow = '';
});

const nothing = (): void => undefined;

/** One of each component that names an element by its id. */
const Tree = ({ of }: { readonly of: string }): JSX.Element => (
    <Drawer title={`The row of the ${of}`} onClose={nothing}>
        <MenuButton
            label="More"
            menuLabel="The row"
            actions={[{ key: 'copy', label: 'Copy', onSelect: nothing }]}
            open
            onOpenChange={nothing}
        />
        <Dialog title={`The question of the ${of}`} alert onClose={nothing} actions={null}>It stays.</Dialog>
    </Drawer>
);

describe('the ids of a page and of a window over it', () => {
    it('are never the same, so the window is found by its own title', () => {
        renderWithKit(<Tree of="page" />);
        renderWithKit(<Tree of="window" />, { ...testKit(), idPrefix: 'window-' });
        const ids = [...document.querySelectorAll('[id]')].map(({ id }) => id);

        assert.deepEqual(ids.filter((id, place) => ids.indexOf(id) !== place), []);
        assert.ok(screen.getByRole('dialog', { name: 'The row of the window' }));
        assert.ok(screen.getByRole('alertdialog', { name: 'The question of the window' }));
    });
});
