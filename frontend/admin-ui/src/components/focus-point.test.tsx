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
import { FocusPoint, type PicturePoint } from '@hryvinskyi/admin-ui';
import { renderWithKit } from '../../test/support/kit.tsx';

afterEach(cleanup);

const words = ({ x, y }: PicturePoint): string => `Focus point, ${x}% from the left, ${y}% from the top`;

function Cut({ disabled }: { readonly disabled?: boolean }): JSX.Element {
    const [point, setPoint] = useState<PicturePoint>({ x: 40, y: 60 });
    return <FocusPoint src="/bag.jpg" width={1600} height={900} value={point} describe={words} onChange={setPoint} disabled={disabled} />;
}

/** The picture, given the place on the screen a browser's layout would give it. */
function picture(): HTMLElement {
    const element = screen.getByRole('button');
    element.getBoundingClientRect = (): DOMRect => new DOMRect(100, 50, 400, 200);
    return element;
}

describe('FocusPoint', () => {
    it('says where the point is, and announces nothing before it is moved', () => {
        renderWithKit(<Cut />);
        assert.equal(picture().getAttribute('aria-label'), 'Focus point, 40% from the left, 60% from the top');
        assert.equal(picture().tabIndex, 0);
        assert.equal(screen.getByRole('status').textContent, '');
    });

    it('goes to the pressed spot of the picture and announces it', () => {
        renderWithKit(<Cut />);
        fireEvent.click(picture(), { clientX: 200, clientY: 100 });
        assert.equal(picture().getAttribute('aria-label'), 'Focus point, 25% from the left, 25% from the top');
        assert.equal(screen.getByRole('status').textContent, 'Focus point, 25% from the left, 25% from the top');
    });

    it('moves by an arrow, which then does not scroll the page, and announces it', () => {
        renderWithKit(<Cut />);
        const scrolls = fireEvent.keyDown(picture(), { key: 'ArrowRight' });
        assert.equal(scrolls, false);
        assert.equal(screen.getByRole('status').textContent, 'Focus point, 41% from the left, 60% from the top');
    });

    it('locked, keeps its point and is no Tab stop', () => {
        renderWithKit(<Cut disabled />);
        fireEvent.click(picture(), { clientX: 200, clientY: 100 });
        fireEvent.keyDown(picture(), { key: 'ArrowRight' });
        assert.equal(picture().getAttribute('aria-label'), 'Focus point, 40% from the left, 60% from the top');
        assert.equal(picture().getAttribute('aria-disabled'), 'true');
        assert.equal(picture().tabIndex, -1);
    });
});
