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
import { PictureChoice } from '@hryvinskyi/admin-ui';
import { renderWithKit } from '../../test/support/kit.tsx';

afterEach(cleanup);

const OPTIONS = [
    { value: 'slideshow', label: 'Slideshow', description: 'One at a time', badge: 'Now', picture: <svg /> },
    { value: 'slider', label: 'Slider', description: 'A row that scrolls', picture: <svg /> },
    { value: 'grid', label: 'Grid', picture: <svg /> },
];

function Shown({ start, disabled }: { readonly start: string; readonly disabled?: boolean }): JSX.Element {
    const [value, setValue] = useState(start);
    return (
        <PictureChoice id="type" label="Shown as" value={value} options={OPTIONS} onChange={setValue} disabled={disabled} />
    );
}

const radio = (name: string): HTMLElement => screen.getByRole('radio', { name });
const stops = (): readonly string[] =>
    screen.getAllByRole('radio').filter((element) => element.tabIndex === 0).map((element) => element.getAttribute('data-value') ?? '');
const checked = (): readonly string[] =>
    screen.queryAllByRole('radio', { checked: true }).map((element) => element.getAttribute('data-value') ?? '');

describe('PictureChoice', () => {
    it('is a named group of radios with the chosen one as its one Tab stop', () => {
        renderWithKit(<Shown start="slider" />);
        assert.ok(screen.getByRole('radiogroup', { name: 'Shown as' }));
        assert.deepEqual(checked(), ['slider']);
        assert.deepEqual(stops(), ['slider']);
    });

    it('can be reached with Tab while nothing in it is chosen', () => {
        renderWithKit(<Shown start="" />);
        assert.deepEqual(checked(), []);
        assert.deepEqual(stops(), ['slideshow']);
    });

    it('moves the choice, the Tab stop and the focus together with an arrow', () => {
        renderWithKit(<Shown start="slideshow" />);
        fireEvent.keyDown(radio('Slideshow'), { key: 'ArrowDown' });
        assert.deepEqual(checked(), ['slider']);
        assert.deepEqual(stops(), ['slider']);
        assert.equal(document.activeElement?.getAttribute('data-value'), 'slider');
    });

    it('takes the choice of a press', () => {
        renderWithKit(<Shown start="slideshow" />);
        fireEvent.click(radio('Grid'));
        assert.deepEqual(checked(), ['grid']);
    });

    it('is announced by its label, with the badge and the line under it as the description', () => {
        renderWithKit(<Shown start="slideshow" />);
        assert.ok(screen.getByRole('radio', { name: 'Slideshow', description: 'Now One at a time' }));
        assert.ok(screen.getByRole('radio', { name: 'Slider', description: 'A row that scrolls' }));
    });

    it('locked, keeps its choice under a press and an arrow', () => {
        renderWithKit(<Shown start="slideshow" disabled />);
        fireEvent.click(radio('Slider'));
        fireEvent.keyDown(radio('Slideshow'), { key: 'ArrowDown' });
        assert.deepEqual(checked(), ['slideshow']);
        assert.equal(screen.getByRole('radiogroup').getAttribute('aria-disabled'), 'true');
    });
});
