/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The colour picker a colour field opens, over a stand-in for the picker library that records what it was given: the
 * colour it hands on, the colour it starts on, and what happens when the field closes before or after the library
 * has arrived, when the library cannot be loaded or cannot draw, and which load it asks for after failed ones.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseHexColour, type HexColour } from '../domain/hex-colour.ts';
import {
    createColourPicker,
    type ColourPickerRequest,
    type PickerLibrary,
    type PickerOptions,
    type PickerWidget,
} from './colour-picker.ts';

interface Deferred<T> {
    readonly promise: Promise<T>;
    resolve(value: T): void;
    reject(error: unknown): void;
}

function deferred<T>(): Deferred<T> {
    let resolve: (value: T) => void = () => undefined;
    let reject: (error: unknown) => void = () => undefined;
    const promise = new Promise<T>((done, fail) => {
        resolve = done;
        reject = fail;
    });
    return { promise, resolve, reject };
}

/** A picker the stand-in drew: where, with what, and whether it was taken away again. */
interface Drawn {
    readonly host: HTMLElement;
    readonly options: PickerOptions;
    expanded: boolean;
    destroyed: boolean;
}

interface FakeLibrary {
    readonly library: PickerLibrary;
    readonly drawn: Drawn[];
    readonly converted: string[];
}

function fakeLibrary(): FakeLibrary {
    const drawn: Drawn[] = [];
    const converted: string[] = [];
    class Widget implements PickerWidget {
        private readonly record: Drawn;

        constructor(host: HTMLElement, options: PickerOptions) {
            this.record = { host, options, expanded: false, destroyed: false };
            drawn.push(this.record);
        }

        expand(): void {
            this.record.expanded = true;
        }

        destroy(): void {
            this.record.destroyed = true;
        }
    }
    return {
        drawn,
        converted,
        library: {
            BlossomColorPicker: Widget,
            hexToHsl: (hex: string) => {
                converted.push(hex);
                return { h: 20, s: 53, l: 36 };
            },
            lightnessToSliderValue: (lightness: number) => lightness + 1000,
        },
    };
}

function colour(text: string): HexColour {
    const parsed = parseHexColour(text);
    assert.ok(parsed !== null, text);
    return parsed;
}

function request(overrides: Partial<ColourPickerRequest> = {}): ColourPickerRequest {
    return {
        host: document.createElement('div'),
        colour: null,
        onPick: () => undefined,
        onClose: () => undefined,
        signal: new AbortController().signal,
        ...overrides,
    };
}

describe('the colour picker of a colour field', () => {
    it('hands a colour picked in the library on in lower case', async () => {
        const fake = fakeLibrary();
        const picked: string[] = [];
        const picker = createColourPicker(() => Promise.resolve(fake.library), () => undefined);

        assert.equal(await picker.open(request({ onPick: (value) => picked.push(value) })), true);
        fake.drawn[0]?.options.onChange({ hex: '#ABCDEF' });

        assert.deepEqual(picked, ['#abcdef']);
    });

    it('opens on the field\'s colour, and on the library\'s own start when the field holds none', async () => {
        const fake = fakeLibrary();
        const picker = createColourPicker(() => Promise.resolve(fake.library), () => undefined);
        const host = document.createElement('div');

        await picker.open(request({ host, colour: colour('#8c4a2b') }));
        await picker.open(request({ colour: null }));

        assert.equal(fake.drawn[0]?.host, host);
        assert.equal(fake.drawn[0]?.expanded, true);
        assert.deepEqual(fake.converted, ['#8c4a2b']);
        assert.deepEqual(fake.drawn[0]?.options.defaultValue, {
            hue: 20,
            saturation: 1036,
            lightness: 36,
            originalSaturation: 53,
            alpha: 100,
            layer: 'outer',
        });
        assert.equal(fake.drawn[1]?.expanded, true);
        assert.equal(fake.drawn[1]?.options.defaultValue, undefined);
    });

    it('takes the picker away when the field closes it', async () => {
        const fake = fakeLibrary();
        const picker = createColourPicker(() => Promise.resolve(fake.library), () => undefined);
        const closing = new AbortController();

        await picker.open(request({ signal: closing.signal }));
        assert.equal(fake.drawn[0]?.destroyed, false);
        closing.abort();

        assert.equal(fake.drawn[0]?.destroyed, true);
    });

    it('draws nothing when the field closed before the library arrived', async () => {
        const fake = fakeLibrary();
        const arriving = deferred<PickerLibrary>();
        const picker = createColourPicker(() => arriving.promise, () => undefined);
        const closing = new AbortController();

        const opened = picker.open(request({ signal: closing.signal }));
        closing.abort();
        arriving.resolve(fake.library);

        assert.equal(await opened, false);
        assert.equal(fake.drawn.length, 0);
    });

    it('reports a library that could not be loaded, draws nothing, and loads it again on the next open', async () => {
        const fake = fakeLibrary();
        const failure = new Error('network');
        const reported: unknown[] = [];
        const loads: Array<() => Promise<PickerLibrary>> = [
            () => Promise.reject(failure),
            () => Promise.resolve(fake.library),
        ];
        const picker = createColourPicker(() => (loads.shift() ?? (() => Promise.reject(new Error('no more'))))(), (error) => reported.push(error));

        assert.equal(await picker.open(request()), false);
        assert.deepEqual(reported, [failure]);
        assert.equal(fake.drawn.length, 0);

        assert.equal(await picker.open(request()), true);
        assert.equal(fake.drawn.length, 1);
    });

    it('asks for the library under the number of loads that failed before, and keeps that number once one loads', async () => {
        const fake = fakeLibrary();
        const attempts: number[] = [];
        let failing = 2;
        const picker = createColourPicker((attempt) => {
            attempts.push(attempt);
            if (failing > 0) {
                failing -= 1;
                return Promise.reject(new Error('network'));
            }
            return Promise.resolve(fake.library);
        }, () => undefined);

        assert.equal(await picker.open(request()), false);
        assert.equal(await picker.open(request()), false);
        assert.equal(await picker.open(request()), true);
        assert.equal(await picker.open(request()), true);

        assert.deepEqual(attempts, [0, 1, 2, 2]);
    });

    const undrawable: ReadonlyArray<readonly [string, (library: PickerLibrary) => PickerLibrary, HexColour | null]> = [
        ['the picker itself', (library) => ({
            ...library,
            BlossomColorPicker: class {
                constructor() {
                    throw new Error('cannot draw');
                }

                expand(): void {}

                destroy(): void {}
            },
        }), null],
        ['the start from the field\'s colour', (library) => ({
            ...library,
            hexToHsl: () => {
                throw new Error('cannot convert');
            },
        }), colour('#8c4a2b')],
    ];
    for (const [part, breakIt, start] of undrawable) {
        it(`reports a library that cannot draw ${part}, and draws nothing`, async () => {
            const reported: unknown[] = [];
            const picker = createColourPicker(() => Promise.resolve(breakIt(fakeLibrary().library)), (error) => reported.push(error));

            assert.equal(await picker.open(request({ colour: start })), false);

            assert.equal(reported.length, 1);
            assert.ok(reported[0] instanceof Error);
        });
    }

    it('hands on nothing the picker shows once the field has closed it', async () => {
        const fake = fakeLibrary();
        const picked: string[] = [];
        const closing = new AbortController();
        const picker = createColourPicker(() => Promise.resolve(fake.library), () => undefined);

        await picker.open(request({ signal: closing.signal, onPick: (value) => picked.push(value) }));
        fake.drawn[0]?.options.onChange({ hex: '#123456' });
        closing.abort();
        fake.drawn[0]?.options.onChange({ hex: '#abcdef' });

        assert.deepEqual(picked, ['#123456']);
    });
});
