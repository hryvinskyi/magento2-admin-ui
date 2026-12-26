/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The dialog as a person meets it. Focus, Escape and the scrim are the drawer's own behaviour, proven there; here: an
 * alert is announced with what it asks and leaves only through its actions, and a dialog that shows something has a
 * way out of its own.
 */
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, fireEvent, screen } from '@testing-library/preact';
import { Button, Dialog } from '@hryvinskyi/admin-ui';
import { renderWithKit } from '../../test/support/kit.tsx';

afterEach(() => {
    cleanup();
    document.body.style.overflow = '';
});

describe('Dialog', () => {
    it('announces an alert with its question and offers no way out but its actions', () => {
        renderWithKit(
            <Dialog title="Delete the record?" alert onClose={() => undefined} actions={<Button>Delete</Button>}>
                <p>The orders it names stay.</p>
            </Dialog>,
        );
        const alert = screen.getByRole('alertdialog', { name: 'Delete the record?' });
        const described = document.getElementById(alert.getAttribute('aria-describedby') ?? '');

        assert.match(described?.textContent ?? '', /The orders it names stay\./);
        assert.deepEqual(screen.getAllByRole('button').map((button) => button.textContent), ['Delete']);
    });

    it('closes what it shows by its own Close and by Escape', () => {
        const closes: string[] = [];
        renderWithKit(
            <Dialog title="orders.csv" subtitle="12 KB" onClose={() => void closes.push('closed')} actions={null}>
                <pre>id,total</pre>
            </Dialog>,
        );
        fireEvent.click(screen.getByRole('button', { name: 'kit.drawer.close' }));
        fireEvent.keyDown(screen.getByRole('dialog', { name: 'orders.csv' }), { key: 'Escape' });

        assert.deepEqual(closes, ['closed', 'closed']);
    });
});
