/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * A section of Stores > Configuration with a value that cannot be is not sent: the field says what is wrong with it,
 * and the banner over the page says how many fields to correct
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {load} = require('./amd.cjs');

const WHOLE = 'Enter a number from 1 to 100.';
const CONFIG = {
    form: '#config-edit-form',
    corrections: {
        'shop/screens/tablet': [
            {check: 'whole_number', terms: {}, sentence: 'Enter a whole number of pixels.'}
        ],
        'shop/screens/desktop': [
            {check: 'whole_number', terms: {}, sentence: 'Enter a whole number of pixels.'},
            {
                check: 'greater_than',
                terms: {field: 'shop/screens/tablet'},
                sentence: 'Desktop has to start after tablet, which starts at %1.'
            }
        ],
        'shop/pictures/quality': [{check: 'whole_number', terms: {min: 1, max: 100}, sentence: WHOLE}],
        'shop/pictures/server': [{check: 'known_to_the_server', terms: {}, sentence: 'The server cannot do that.'}]
    },
    sentences: [
        'The configuration was not saved. One field needs a correction; it is marked below.',
        'The configuration was not saved. 2 fields need a correction; they are marked below.',
        'The configuration was not saved. 3 fields need a correction; they are marked below.'
    ]
};

/**
 * The admin's form with the module's script on it. The form keeps to what the platform's validation does: it judges
 * each field that is not disabled by the rules its classes name, and sends the form when all of them are content.
 *
 * @param {Object<string, string>} values By the path of the field
 * @param {string[]} [disabled] The paths of the fields that inherit their value
 * @returns {{send: function(): {sent: boolean, said: Object<string, string>}, change: function(string, string): void,
 *     banner: function(): ?string}} `banner` is null while the banner is hidden
 */
function settingsForm(values, disabled = []) {
    const rules = {};
    const listeners = {};
    const text = {textContent: ''};
    const fields = Object.keys(values).map((path) => {
        const classes = new Set();

        return {
            path,
            id: path.replaceAll('/', '_'),
            value: values[path],
            disabled: disabled.includes(path),
            classes,
            classList: {add: (name) => classes.add(name)}
        };
    });
    const banner = {
        hidden: true,
        querySelector: () => text,
        ownerDocument: {getElementById: (id) => fields.find((field) => field.id === id) ?? null}
    };
    const form = {
        on: (events, listener) => {
            events.split(' ').forEach((event) => {
                listeners[event.split('.')[0]] = listener;
            });

            return form;
        }
    };
    const $ = () => form;
    $.validator = {
        addMethod: (name, check, message) => {
            rules[name] = {check, message};
        }
    };

    load('Hryvinskyi_AdminUi/js/settings/correction-banner', {jquery: $, 'jquery/validate': undefined})(CONFIG, banner);

    return {
        send: () => {
            const said = {};
            const errorList = [];

            fields.filter((field) => !field.disabled).forEach((field) => {
                field.classes.forEach((name) => {
                    const rule = rules[name];

                    if (rule && !rule.check(field.value, field, true)) {
                        said[field.path] = rule.message(true, field);
                        errorList.push({element: field});
                    }
                });
            });
            if (errorList.length > 0) {
                listeners['invalid-form']({}, {errorList});
            }

            return {sent: errorList.length === 0, said};
        },
        change: (path, value) => {
            fields.find((field) => field.path === path).value = value;
            listeners.input({}, undefined);
        },
        banner: () => banner.hidden ? null : text.textContent
    };
}

test('each wrong field has its own sentence, the banner names how many, and nothing is sent', () => {
    const form = settingsForm({
        'shop/screens/tablet': 'wide',
        'shop/screens/desktop': '1200',
        'shop/pictures/quality': '101'
    });

    assert.deepEqual(form.send(), {
        sent: false,
        said: {'shop/screens/tablet': 'Enter a whole number of pixels.', 'shop/pictures/quality': WHOLE}
    });
    assert.equal(form.banner(), CONFIG.sentences[1]);
});

test('one wrong field is told in the singular, and the banner goes with the next change', () => {
    const form = settingsForm({'shop/screens/tablet': '768', 'shop/screens/desktop': '640'});

    assert.deepEqual(form.send(), {
        sent: false,
        said: {'shop/screens/desktop': 'Desktop has to start after tablet, which starts at 768.'}
    });
    assert.equal(form.banner(), CONFIG.sentences[0]);

    form.change('shop/screens/desktop', '1024');
    assert.equal(form.banner(), null);
    assert.deepEqual(form.send(), {sent: true, said: {}});
    assert.equal(form.banner(), null);
});

test('a number is whole and within its limits, whatever spaces stand around it', () => {
    const taken = (value) => settingsForm({'shop/pictures/quality': value}).send().sent;

    assert.deepEqual(['1', '100', ' 55 '].map(taken), [true, true, true]);
    assert.deepEqual(['0', '101', '1.5', ''].map(taken), [false, false, false, false]);
});

test('a correction without terms has no limits, also where the admin gives every list functions named min and max', () => {
    const terms = Object.create({min: () => undefined, max: () => undefined});
    const corrections = load('Hryvinskyi_AdminUi/js/settings/corrections');

    assert.equal(corrections.refusal('1200', [{check: 'whole_number', terms, sentence: WHOLE}], () => undefined), '');
});

test('a number that follows another is greater than it, an inherited one included', () => {
    const said = (tablet, desktop, inherits = []) => settingsForm(
        {'shop/screens/tablet': tablet, 'shop/screens/desktop': desktop},
        inherits
    ).send().said['shop/screens/desktop'];

    assert.equal(said('768', '769'), undefined);
    assert.equal(said('768', '768'), 'Desktop has to start after tablet, which starts at 768.');
    assert.equal(said('900', '800', ['shop/screens/tablet']), 'Desktop has to start after tablet, which starts at 900.');
    assert.equal(said('wide', '5'), undefined, 'the other field has a sentence of its own');
});

test('what the page cannot judge is left to the server', () => {
    const form = settingsForm({'shop/screens/desktop': '5', 'shop/pictures/server': 'x'});

    assert.deepEqual(form.send(), {sent: true, said: {}});
});
