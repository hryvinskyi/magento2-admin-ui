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
import { TextInput } from '@hryvinskyi/admin-ui';
import { renderWithKit } from '../../test/support/kit.tsx';

afterEach(cleanup);

/** A page that keeps a number, so what it hands back is written anew ("1.50" comes back as "1.5"). */
function Seconds({ log }: { readonly log: string[] }): JSX.Element {
    const [value, setValue] = useState('6');
    return (
        <TextInput
            id="seconds"
            type="number"
            label="Each one stays for"
            suffix="seconds"
            min={1}
            max={60}
            step={0.5}
            value={value}
            onInput={(text) => {
                log.push(text);
                setValue(text === '' ? '' : String(Number(text)));
            }}
        />
    );
}

function field(): HTMLInputElement {
    const element = screen.getByLabelText('Each one stays for');
    assert.ok(element instanceof HTMLInputElement);
    return element;
}

const type = (text: string): void => void fireEvent.input(field(), { target: { value: text } });

describe('TextInput of the type number', () => {
    it('hands on a number between the limits as typed, and leaves it alone while it is typed', () => {
        const log: string[] = [];
        renderWithKit(<Seconds log={log} />);
        type('1.50');
        assert.deepEqual(log, ['1.50']);
        assert.equal(field().value, '1.50');
        fireEvent.blur(field());
        assert.equal(field().value, '1.5');
    });

    it('never hands on a number beyond a limit: on leaving, it is the limit', () => {
        const log: string[] = [];
        renderWithKit(<Seconds log={log} />);
        type('75');
        assert.deepEqual(log, []);
        assert.equal(field().value, '75');
        fireEvent.blur(field());
        assert.deepEqual(log, ['60']);
        assert.equal(field().value, '60');
    });

    it('hands on an emptied field, for the page to judge, though it held back the number before', () => {
        const log: string[] = [];
        renderWithKit(<Seconds log={log} />);
        type('75');
        type('');
        assert.deepEqual(log, ['']);
    });
});
