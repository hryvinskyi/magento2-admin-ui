/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * A colour input that may stay empty, and the picker beside every colour input, found the way a person finds them:
 * by role and accessible name. The picker is the real library, loaded on the first open as the page loads it; its
 * petals are the buttons it names "Select color …". The kit's phrases are their own keys here.
 */
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/preact';
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { ColourInput } from '@hryvinskyi/admin-ui';
import { phraseLog, renderWithKit, testKit } from '../../test/support/kit.tsx';

afterEach(cleanup);

describe('ColourInput with its picker', () => {
    /** A colour field that may stay empty, holding what it is given, and the values it handed on. */
    function OwnColour({ start, picked = [], disabled = false }: {
        readonly start: string;
        readonly picked?: string[];
        readonly disabled?: boolean;
    }): JSX.Element {
        const [colour, setColour] = useState(start);
        const onInput = (value: string): void => {
            picked.push(value);
            setColour(value);
        };
        return (
            <ColourInput
                id="own"
                label="Own colour"
                value={colour}
                onInput={onInput}
                optional
                emptyLabel="From the look"
                disabled={disabled}
            />
        );
    }

    const petals = (): HTMLElement[] => screen.queryAllByRole('button', { name: /^Select color/ });

    it('with optional, takes an empty value as valid: no message, the empty label shown, nothing to clear', () => {
        renderWithKit(<OwnColour start="" />);
        const input = screen.getByRole('textbox', { name: 'Own colour' });
        assert.equal(input.getAttribute('aria-invalid'), 'false');
        assert.equal(input.getAttribute('aria-describedby'), null);
        assert.equal(input.getAttribute('placeholder'), 'From the look');
        assert.equal(document.querySelector('.hui-field__error'), null);
        assert.ok(screen.getByRole('button', { name: 'kit.colour.pick' }));
        assert.equal(screen.queryByRole('button', { name: 'kit.colour.clear' }), null);
    });

    it('clears an optional colour to empty, and offers no clearing to a colour that is not optional', () => {
        const picked: string[] = [];
        renderWithKit(<OwnColour start="#8c4a2b" picked={picked} />);
        fireEvent.click(screen.getByRole('button', { name: 'kit.colour.clear' }));
        assert.deepEqual(picked, ['']);
        assert.equal(screen.getByRole<HTMLInputElement>('textbox', { name: 'Own colour' }).value, '');
        cleanup();

        renderWithKit(<ColourInput id="accent" label="Accent colour" value="#8c4a2b" onInput={() => undefined} />);
        assert.ok(screen.getByRole('button', { name: 'kit.colour.pick' }));
        assert.equal(screen.queryByRole('button', { name: 'kit.colour.clear' }), null);
    });

    it('hands a colour picked in the picker to onInput in lower case, and the swatch shows it', async () => {
        const picked: string[] = [];
        renderWithKit(<OwnColour start="" picked={picked} />);
        const button = screen.getByRole('button', { name: 'kit.colour.pick' });
        fireEvent.click(button);
        assert.equal(button.getAttribute('aria-expanded'), 'true');
        await waitFor(() => assert.ok(petals().length > 0));

        const petal = petals()[0];
        assert.ok(petal !== undefined);
        fireEvent.click(petal);

        const last = picked.at(-1) ?? '';
        assert.match(last, /^#[0-9a-f]{6}$/);
        assert.equal(screen.getByRole<HTMLInputElement>('textbox', { name: 'Own colour' }).value, last);
        assert.equal(button.getAttribute('data-empty'), 'false');
    });

    it('closes the picker on Escape and gives focus back to the picker button', async () => {
        renderWithKit(<OwnColour start="#8c4a2b" />);
        const button = screen.getByRole('button', { name: 'kit.colour.pick' });
        fireEvent.click(button);
        await waitFor(() => assert.ok(petals().length > 0));
        const petal = petals()[0];
        assert.ok(petal !== undefined);
        petal.focus();

        fireEvent.keyDown(petal, { key: 'Escape' });

        await waitFor(() => assert.equal(petals().length, 0));
        assert.equal(button.getAttribute('aria-expanded'), 'false');
        assert.equal(document.activeElement, button);
    });

    it('closes the picker on Escape pressed on its button, focus staying there, and the Escape goes no further', async () => {
        const heard: string[] = [];
        renderWithKit(
            <div onKeyDown={(event) => heard.push(event.key)}>
                <OwnColour start="#8c4a2b" />
            </div>,
        );
        const button = screen.getByRole('button', { name: 'kit.colour.pick' });
        button.focus();
        fireEvent.click(button);
        await waitFor(() => assert.ok(petals().length > 0));

        fireEvent.keyDown(button, { key: 'Escape' });

        await waitFor(() => assert.equal(petals().length, 0));
        assert.equal(button.getAttribute('aria-expanded'), 'false');
        assert.equal(document.activeElement, button);
        assert.deepEqual(heard, []);
    });

    it('closes the picker when the input becomes disabled while it is open', async () => {
        const view = renderWithKit(<OwnColour start="#8c4a2b" />);
        const button = screen.getByRole('button', { name: 'kit.colour.pick' });
        fireEvent.click(button);
        await waitFor(() => assert.ok(petals().length > 0));

        view.rerender(<OwnColour start="#8c4a2b" disabled />);

        await waitFor(() => assert.equal(petals().length, 0));
        assert.equal(button.getAttribute('aria-expanded'), 'false');
    });

    it('draws the picker at the swatch, outside the flow of the page, and keeps it there when the page scrolls', async () => {
        renderWithKit(<OwnColour start="#8c4a2b" />);
        const button = screen.getByRole('button', { name: 'kit.colour.pick' });
        let swatch = new DOMRect(100, 200, 22, 22);
        button.getBoundingClientRect = () => swatch;
        fireEvent.click(button);
        await waitFor(() => assert.ok(petals().length > 0));
        const host = petals()[0]?.closest<HTMLElement>('.hui-colour__picker');
        assert.ok(host !== null && host !== undefined);
        assert.deepEqual([host.style.left, host.style.top], ['111px', '211px']);

        swatch = new DOMRect(100, 40, 22, 22);
        window.dispatchEvent(new Event('scroll'));

        assert.deepEqual([host.style.left, host.style.top], ['111px', '51px']);
    });

    it('closes the picker once its swatch is scrolled out of sight of a scrolling panel around it or of the viewport', async () => {
        renderWithKit(
            <div>
                <div data-testid="panel" style={{ overflowY: 'auto' }}>
                    <ColourInput id="in-panel" value="#8c4a2b" onInput={() => undefined} fieldName="In a panel" />
                </div>
                <ColourInput id="on-page" value="#8c4a2b" onInput={() => undefined} fieldName="On the page" />
            </div>,
            testKit(phraseLog(), { 'kit.colour.pickFor': '%1' }),
        );
        screen.getByTestId('panel').getBoundingClientRect = () => new DOMRect(0, 100, 500, 300);
        const inPanel = screen.getByRole('button', { name: 'In a panel' });
        const onPage = screen.getByRole('button', { name: 'On the page' });
        let panelSwatch = new DOMRect(100, 200, 22, 22);
        let pageSwatch = new DOMRect(100, 500, 22, 22);
        inPanel.getBoundingClientRect = () => panelSwatch;
        onPage.getBoundingClientRect = () => pageSwatch;
        fireEvent.click(inPanel);
        fireEvent.click(onPage);
        const drawn = (swatch: HTMLElement): boolean =>
            (swatch.closest('.hui-colour')?.querySelector('.hui-colour__picker')?.childElementCount ?? 0) > 0;
        await waitFor(() => assert.ok(drawn(inPanel) && drawn(onPage)));

        panelSwatch = new DOMRect(100, 79, 22, 22);
        window.dispatchEvent(new Event('scroll'));
        assert.equal(inPanel.getAttribute('aria-expanded'), 'true', 'one pixel of the swatch still shows in the panel');

        panelSwatch = new DOMRect(100, 78, 22, 22);
        window.dispatchEvent(new Event('scroll'));
        await waitFor(() => assert.equal(inPanel.getAttribute('aria-expanded'), 'false'));

        pageSwatch = new DOMRect(window.innerWidth, 500, 22, 22);
        window.dispatchEvent(new Event('resize'));
        await waitFor(() => assert.equal(onPage.getAttribute('aria-expanded'), 'false'));
        await waitFor(() => assert.equal(petals().length, 0));
    });

    it('names its picker button after its field when it is given the field\'s name', () => {
        const kit = testKit(phraseLog(), { 'kit.colour.pickFor': 'Pick a colour for %1' });
        renderWithKit(
            <div>
                <ColourInput id="background" value="" onInput={() => undefined} optional fieldName="Banner background" />
                <ColourInput id="text" value="" onInput={() => undefined} optional fieldName="Text colour" />
            </div>,
            kit,
        );

        assert.ok(screen.getByRole('button', { name: 'Pick a colour for Banner background' }));
        assert.ok(screen.getByRole('button', { name: 'Pick a colour for Text colour' }));
    });

    it('closes the picker when its button is pressed again', async () => {
        renderWithKit(<OwnColour start="#8c4a2b" />);
        const button = screen.getByRole('button', { name: 'kit.colour.pick' });
        fireEvent.click(button);
        await waitFor(() => assert.ok(petals().length > 0));

        fireEvent.pointerDown(button);
        fireEvent.click(button);

        await waitFor(() => assert.equal(petals().length, 0));
        await new Promise((done) => setTimeout(done, 20));
        assert.equal(petals().length, 0);
        assert.equal(button.getAttribute('aria-expanded'), 'false');
    });

    it('when disabled, cannot open its picker, and its clear button is disabled too', async () => {
        renderWithKit(<OwnColour start="#8c4a2b" disabled />);
        const button = screen.getByRole<HTMLButtonElement>('button', { name: 'kit.colour.pick' });
        assert.equal(button.disabled, true);
        assert.equal(screen.getByRole<HTMLButtonElement>('button', { name: 'kit.colour.clear' }).disabled, true);

        fireEvent.click(button);
        await new Promise((done) => setTimeout(done, 20));

        assert.equal(petals().length, 0);
        assert.equal(button.getAttribute('aria-expanded'), 'false');
    });
});
