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
import { ScreenNumbers, ScreenValues, SelectInput, type ByScreen } from '@hryvinskyi/admin-ui';
import { renderWithKit } from '../../test/support/kit.tsx';

afterEach(cleanup);

const NAMES = { desktop: 'Desktop', tablet: 'Tablet', phone: 'Phone' };
const RATIOS = ['16:9', '4:5'].map((ratio) => ({ value: ratio, label: ratio }));

function Columns({ log }: { readonly log: ByScreen<number>[] }): JSX.Element {
    const [value, setValue] = useState<ByScreen<number>>({ desktop: 4, tablet: 2.4, phone: 1.3 });
    return (
        <ScreenNumbers
            id="columns"
            label="Items in view"
            names={NAMES}
            value={value}
            min={1}
            max={8}
            step={0.5}
            onChange={(next) => {
                log.push(next);
                setValue(next);
            }}
        />
    );
}

function phone(): HTMLInputElement {
    const element = screen.getByLabelText('Items in view, Phone');
    assert.ok(element instanceof HTMLInputElement);
    return element;
}

describe('ScreenNumbers', () => {
    it('changes the number of one screen alone, its half kept', () => {
        const log: ByScreen<number>[] = [];
        renderWithKit(<Columns log={log} />);
        fireEvent.input(phone(), { target: { value: '1.5' } });
        assert.deepEqual(log, [{ desktop: 4, tablet: 2.4, phone: 1.5 }]);
    });

    it('holds the number of a screen inside the limits', () => {
        const log: ByScreen<number>[] = [];
        renderWithKit(<Columns log={log} />);
        fireEvent.input(phone(), { target: { value: '12' } });
        fireEvent.blur(phone());
        assert.deepEqual(log, [{ desktop: 4, tablet: 2.4, phone: 8 }]);
    });

    it('goes back to the number a screen had when its field is left empty', () => {
        const log: ByScreen<number>[] = [];
        renderWithKit(<Columns log={log} />);
        fireEvent.input(phone(), { target: { value: '' } });
        fireEvent.blur(phone());
        assert.deepEqual(log, []);
        assert.equal(phone().value, '1.3');
    });
});

describe('ScreenValues', () => {
    it('draws the page\'s own control for each screen, and changes the value of that screen alone', () => {
        const log: ByScreen<string>[] = [];
        renderWithKit(
            <ScreenValues
                id="shape"
                label="Shape of the picture"
                names={NAMES}
                value={{ desktop: '16:9', tablet: '16:9', phone: '16:9' }}
                onChange={(next) => log.push(next)}
            >
                {(cell) => (
                    <SelectInput id={cell.id} label={cell.label} value={cell.value} options={RATIOS} onChange={cell.onChange} />
                )}
            </ScreenValues>,
        );
        assert.deepEqual(
            screen.getAllByRole('combobox').map((element) => element.getAttribute('aria-label')),
            ['Shape of the picture, Desktop', 'Shape of the picture, Tablet', 'Shape of the picture, Phone'],
        );
        fireEvent.change(screen.getByLabelText('Shape of the picture, Tablet'), { target: { value: '4:5' } });
        assert.deepEqual(log, [{ desktop: '16:9', tablet: '4:5', phone: '16:9' }]);
    });
});
