/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The parts a list of rows acts through, found by role and accessible name: the row menu (opening, the keys inside
 * it, closing from outside, choosing an action, where the open list stands), a switch that says "On" and "Off" in the
 * page's words, and a message strip the person can dismiss.
 */
import assert from 'node:assert/strict';
import { afterEach, describe, it, type TestContext } from 'node:test';
import { cleanup, fireEvent, screen } from '@testing-library/preact';
import { render, type JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Dialog, MenuButton, MessageStrip, Switch } from '@hryvinskyi/admin-ui';
import { phraseLog, renderWithKit, testKit } from '../../test/support/kit.tsx';

afterEach(cleanup);

describe('MenuButton', () => {
    function RowMenu({ chosen, elsewhere }: {
        readonly chosen: string[];
        /** Runs when the button outside the menu is pressed. */
        readonly elsewhere?: (() => void) | undefined;
    }): JSX.Element {
        const [open, setOpen] = useState(false);
        return (
            <div>
                <MenuButton
                    label="More for Product"
                    menuLabel="Product"
                    open={open}
                    onOpenChange={setOpen}
                    actions={[
                        { key: 'copy', label: 'Duplicate', icon: 'content_copy', onSelect: () => chosen.push('copy') },
                        { key: 'export', label: 'Export', icon: 'download', onSelect: () => chosen.push('export') },
                        { key: 'delete', label: 'Delete', icon: 'delete', tone: 'danger', onSelect: () => chosen.push('delete') },
                    ]}
                />
                <button type="button" onClick={elsewhere}>Elsewhere</button>
            </div>
        );
    }

    it('says it opens a menu, and opens a named menu with the first action focused', () => {
        renderWithKit(<RowMenu chosen={[]} />);
        const button = screen.getByRole('button', { name: 'More for Product' });
        assert.equal(button.getAttribute('aria-haspopup'), 'menu');
        assert.equal(button.getAttribute('aria-expanded'), 'false');
        assert.equal(screen.queryByRole('menu'), null);

        fireEvent.click(button);

        assert.equal(button.getAttribute('aria-expanded'), 'true');
        const menu = screen.getByRole('menu', { name: 'Product' });
        assert.equal(button.getAttribute('aria-controls'), menu.id);
        assert.deepEqual(screen.getAllByRole('menuitem').map((item) => item.textContent), ['Duplicate', 'Export', 'Delete']);
        assert.equal(document.activeElement, screen.getByRole('menuitem', { name: 'Duplicate' }));
        assert.equal(screen.getByRole('menuitem', { name: 'Delete' }).getAttribute('data-tone'), 'danger');
    });

    it('moves between the actions with the arrow keys, wrapping, and to the ends with Home and End', () => {
        renderWithKit(<RowMenu chosen={[]} />);
        fireEvent.click(screen.getByRole('button', { name: 'More for Product' }));
        const menu = screen.getByRole('menu');

        fireEvent.keyDown(menu, { key: 'ArrowDown' });
        assert.equal(document.activeElement, screen.getByRole('menuitem', { name: 'Export' }));
        fireEvent.keyDown(menu, { key: 'End' });
        assert.equal(document.activeElement, screen.getByRole('menuitem', { name: 'Delete' }));
        fireEvent.keyDown(menu, { key: 'ArrowDown' });
        assert.equal(document.activeElement, screen.getByRole('menuitem', { name: 'Duplicate' }));
        fireEvent.keyDown(menu, { key: 'ArrowUp' });
        assert.equal(document.activeElement, screen.getByRole('menuitem', { name: 'Delete' }));
        fireEvent.keyDown(menu, { key: 'Home' });
        assert.equal(document.activeElement, screen.getByRole('menuitem', { name: 'Duplicate' }));
    });

    it('closes on Escape and gives focus back to its button', () => {
        renderWithKit(<RowMenu chosen={[]} />);
        const button = screen.getByRole('button', { name: 'More for Product' });
        fireEvent.click(button);

        fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });

        assert.equal(screen.queryByRole('menu'), null);
        assert.equal(button.getAttribute('aria-expanded'), 'false');
        assert.equal(document.activeElement, button);
    });

    it('keeps the keys it uses from the window around it, and leaves that window the Tab that moves the focus on', () => {
        const heard: string[] = [];
        let closed = 0;
        renderWithKit(
            <Dialog title="Products" onClose={() => { closed += 1; }} actions={null}>
                <div onKeyDown={(event) => heard.push(event.key)}><RowMenu chosen={[]} /></div>
            </Dialog>
        );
        const button = screen.getByRole('button', { name: 'More for Product' });
        fireEvent.click(button);
        fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Duplicate' }), { key: 'ArrowDown' });
        fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Export' }), { key: 'Escape' });
        assert.deepEqual([screen.queryAllByRole('menu').length, heard, closed], [0, [], 0]);

        fireEvent.click(button);
        fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Duplicate' }), { key: 'Tab' });
        fireEvent.keyDown(button, { key: 'Escape' });
        assert.deepEqual([screen.queryAllByRole('menu').length, heard, closed], [0, ['Tab', 'Escape'], 1]);
    });

    it('hears a key pressed before the page is painted with it open, and spends no press made before it is painted closed', () => {
        const host = document.body.appendChild(document.createElement('div'));
        const asked: boolean[] = [];
        const pressed: string[] = [];
        // Drawn without the wrapper that runs what waits for the paint, so the page is seen as it stands before it.
        const draw = (open: boolean): void => render(
            <div>
                <MenuButton
                    label="More for Product"
                    menuLabel="Product"
                    open={open}
                    onOpenChange={(next) => asked.push(next)}
                    actions={[{ key: 'copy', label: 'Duplicate', onSelect: () => undefined }]}
                />
                <button type="button" onClick={() => pressed.push('elsewhere')}>Elsewhere</button>
            </div>,
            host
        );
        try {
            draw(true);
            fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
            assert.deepEqual(asked, [false], 'the key closes the menu');

            draw(false);
            const elsewhere = screen.getByRole('button', { name: 'Elsewhere' });
            fireEvent.pointerDown(elsewhere);
            fireEvent.click(elsewhere);
            assert.deepEqual(pressed, ['elsewhere'], 'the press does what it was made for');
        } finally {
            render(null, host);
            host.remove();
        }
    });

    it('closes when something outside it is pressed, and stays open for a press inside', () => {
        renderWithKit(<RowMenu chosen={[]} />);
        fireEvent.click(screen.getByRole('button', { name: 'More for Product' }));

        fireEvent.pointerDown(screen.getByRole('menuitem', { name: 'Export' }));
        assert.ok(screen.getByRole('menu'));

        fireEvent.pointerDown(screen.getByRole('button', { name: 'Elsewhere' }));
        assert.equal(screen.queryByRole('menu'), null);
        fireEvent.click(screen.getByRole('button', { name: 'Elsewhere' }));
    });

    it('spends the press that closes it: what lies under that press runs with the next one only', () => {
        const ran: string[] = [];
        renderWithKit(<RowMenu chosen={[]} elsewhere={() => ran.push('elsewhere')} />);
        const outside = screen.getByRole('button', { name: 'Elsewhere' });
        fireEvent.click(screen.getByRole('button', { name: 'More for Product' }));

        fireEvent.pointerDown(outside);
        const focused = fireEvent.mouseDown(outside);
        fireEvent.pointerUp(outside);
        fireEvent.click(outside);

        assert.equal(focused, false, 'the press moves no focus either');
        assert.deepEqual(ran, []);

        fireEvent.pointerDown(outside);
        fireEvent.click(outside);
        assert.deepEqual(ran, ['elsewhere']);
    });

    it('lets a key act after a press that closed it and never became a click', () => {
        const ran: string[] = [];
        renderWithKit(<RowMenu chosen={[]} elsewhere={() => ran.push('elsewhere')} />);
        const outside = screen.getByRole('button', { name: 'Elsewhere' });
        fireEvent.click(screen.getByRole('button', { name: 'More for Product' }));

        fireEvent.pointerDown(outside);
        fireEvent.keyDown(outside, { key: 'Enter' });
        fireEvent.click(outside);

        assert.deepEqual(ran, ['elsewhere']);
    });

    it('closes before the chosen action runs, and runs only that one', () => {
        const chosen: string[] = [];
        renderWithKit(<RowMenu chosen={chosen} />);
        fireEvent.click(screen.getByRole('button', { name: 'More for Product' }));

        fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));

        assert.deepEqual(chosen, ['delete']);
        assert.equal(screen.queryByRole('menu'), null);
        assert.equal(document.activeElement, screen.getByRole('button', { name: 'More for Product' }));
    });

    /** The size of the open list, since the test's DOM lays nothing out. */
    const MENU = { width: 210, height: 154 };

    /** A corner of its own the open list counts its offsets from, far from the window's. */
    const CORNER = { left: 90, top: 120 };

    /**
     * Gives the test's DOM the boxes the component measures: the button stands where `button` says, and the open
     * list stands where the offsets written on it put it — counted from a corner that is not the window's, the way
     * an ancestor that holds its own layout together (the kit's page frame is one) counts a box fixed to the
     * window. A list placed from the window's coordinates alone therefore reaches its button here only if the
     * offsets are worked out from the list's own box, as it must be on a real page.
     */
    function laidOut(button: () => DOMRect): () => void {
        const measured = Element.prototype.getBoundingClientRect;
        Element.prototype.getBoundingClientRect = function (this: Element): DOMRect {
            if (this.classList.contains('hui-menu__button')) {
                return button();
            }
            if (this instanceof HTMLElement && this.classList.contains('hui-menu__list')) {
                return new DOMRect(
                    CORNER.left + (Number.parseFloat(this.style.left) || 0),
                    CORNER.top + (Number.parseFloat(this.style.top) || 0),
                    MENU.width,
                    MENU.height,
                );
            }
            return measured.call(this);
        };
        return (): void => void (Element.prototype.getBoundingClientRect = measured);
    }

    /** Where the open list stands, in the window's coordinates. */
    const listBox = (): DOMRect => screen.getByRole('menu').getBoundingClientRect();

    function openRowMenu(t: TestContext, button: () => DOMRect): void {
        t.after(laidOut(button));
        renderWithKit(<RowMenu chosen={[]} />);
        fireEvent.click(screen.getByRole('button', { name: 'More for Product' }));
    }

    it('hangs the open list under its button, their right edges together', (t) => {
        const button = new DOMRect(700, 300, 34, 34);
        openRowMenu(t, () => button);

        const box = listBox();

        assert.deepEqual([box.top, box.right], [button.bottom + 4, button.right]);
    });

    it('stands the open list over its button when the window has no room for it under the button', (t) => {
        const button = new DOMRect(700, window.innerHeight - 100, 34, 34);
        openRowMenu(t, () => button);

        const box = listBox();

        assert.deepEqual([box.bottom, box.right], [button.top - 4, button.right]);
    });

    it('moves the open list left until it fits when its button ends past the window\'s edge', (t) => {
        const button = new DOMRect(window.innerWidth - 10, 300, 34, 34);
        openRowMenu(t, () => button);

        const box = listBox();

        assert.deepEqual([box.left, box.right], [window.innerWidth - MENU.width, window.innerWidth]);
    });

    it('works out where the open list stands again when the window is resized', (t) => {
        const height = window.innerHeight;
        t.after((): void => void (window.innerHeight = height));
        const button = new DOMRect(700, 300, 34, 34);
        openRowMenu(t, () => button);
        assert.equal(listBox().top, button.bottom + 4, 'under the button while the window has room for it');

        window.innerHeight = 420;
        window.dispatchEvent(new Event('resize'));

        assert.equal(listBox().bottom, button.top - 4);
    });

    it('works out where the open list stands again when something scrolls, the window or anything in it', (t) => {
        let button = new DOMRect(700, 300, 34, 34);
        openRowMenu(t, () => button);
        assert.equal(listBox().top, button.bottom + 4);

        button = new DOMRect(700, 120, 34, 34);
        screen.getByRole('button', { name: 'Elsewhere' }).dispatchEvent(new Event('scroll'));

        assert.equal(listBox().top, button.bottom + 4);
    });
});

describe('Switch with the page\'s words', () => {
    it('says the page\'s words beside the track in place of the kit\'s, and reads none of the kit\'s', () => {
        const log = phraseLog();
        function Product(): JSX.Element {
            const [on, setOn] = useState(true);
            return <Switch checked={on} onChange={setOn} label="Product" size="small" words={{ on: 'On', off: 'Off' }} />;
        }
        renderWithKit(<Product />, testKit(log));
        const control = screen.getByRole('switch', { name: 'Product' });
        assert.equal(control.textContent, 'On');

        fireEvent.click(control);

        assert.equal(control.getAttribute('aria-checked'), 'false');
        assert.equal(control.textContent, 'Off');
        assert.equal(log.asked.has('kit.switch.yes'), false);
        assert.equal(log.asked.has('kit.switch.no'), false);
    });
});

describe('MessageStrip that can be dismissed', () => {
    it('ends in a close button that takes it away, and has none unless asked', () => {
        function Toast(): JSX.Element {
            const [shown, setShown] = useState(true);
            return shown
                ? <MessageStrip tone="success" onDismiss={() => setShown(false)}>Product was duplicated.</MessageStrip>
                : <p>Gone</p>;
        }
        renderWithKit(<div><Toast /><MessageStrip tone="info">Plain</MessageStrip></div>);
        assert.equal(screen.getAllByRole('button').length, 1);
        assert.ok(screen.getByRole('status'));

        fireEvent.click(screen.getByRole('button', { name: 'kit.strip.dismiss' }));

        assert.equal(screen.queryByText('Product was duplicated.'), null);
        assert.ok(screen.getByText('Gone'));
    });
});

describe('MessageStrip with an action that can be dismissed', () => {
    it('draws the action before the close button, and both do their own work', () => {
        let again = 0;
        let closed = 0;
        renderWithKit(
            <MessageStrip
                tone="error"
                action={{ label: 'Try again', onClick: () => void again++ }}
                onDismiss={() => void closed++}
            >
                The draft could not be saved.
            </MessageStrip>,
        );
        const buttons = screen.queryAllByRole('button');
        const [retry, dismiss] = buttons;

        assert.ok(retry instanceof HTMLButtonElement);
        assert.ok(dismiss instanceof HTMLButtonElement);
        assert.deepEqual(buttons.map((button) => button.getAttribute('aria-label') ?? button.textContent), [
            'Try again',
            'kit.strip.dismiss',
        ]);
        fireEvent.click(retry);
        assert.deepEqual([again, closed], [1, 0]);
        fireEvent.click(dismiss);
        assert.deepEqual([again, closed], [1, 1]);
    });
});

describe('MessageStrip with a link', () => {
    it('ends in a real link to the screen where the person goes on, drawn as a tertiary button with an arrow', () => {
        renderWithKit(
            <MessageStrip tone="success" link={{ label: 'Open it', href: '/admin/snippets/edit/?id=7' }}>
                Product was added.
            </MessageStrip>,
        );
        const link = screen.getByRole('link', { name: 'Open it' });

        assert.equal(link.getAttribute('href'), '/admin/snippets/edit/?id=7');
        assert.equal(link.className, 'hui-button hui-button--tertiary hui-button--anchor');
        assert.equal(link.querySelectorAll('svg').length, 1);
        assert.equal(screen.queryByRole('button'), null);
    });
});
