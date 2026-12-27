/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
// @ts-check

/**
 * The rules for typed settings as the page checks them before the form is sent, each as the server checks it again
 *
 * No wording is here: the page gives the sentences.
 */
define([], function () {
    'use strict';

    var WHOLE = /^[0-9]+$/;

    /**
     * Whether an object has the name itself. The admin's page gives every list functions of its own, such as `min` and
     * `max`, and a correction without terms arrives as an empty list.
     *
     * @param {object} owner
     * @param {string} name
     * @returns {boolean}
     */
    function has(owner, name) {
        return Object.prototype.hasOwnProperty.call(owner, name);
    }

    /**
     * What is wrong with a value, by the name of the check: null for a value that is right, or what stands for `%1`
     * and on in the sentence
     *
     * @type {Readonly<Record<string, import('Hryvinskyi_AdminUi/js/settings/corrections').Check>>}
     */
    var checks = Object.freeze({
        whole_number: function (value, terms) {
            var digits = value.trim(),
                number = Number(digits),
                isRight = WHOLE.test(digits)
                    && number >= (has(terms, 'min') ? Number(terms.min) : 0)
                    && number <= (has(terms, 'max') ? Number(terms.max) : Infinity);

            return isRight ? null : [];
        },

        greater_than: function (value, terms, valueOf) {
            var digits = value.trim(),
                other = (valueOf(String(terms.field)) ?? '').trim();

            if (!WHOLE.test(digits) || !WHOLE.test(other) || Number(digits) > Number(other)) {
                return null;
            }

            return [other];
        }
    });

    /** @type {import('Hryvinskyi_AdminUi/js/settings/corrections').Corrections} */
    var module = {
        /**
         * The sentence of the first correction a value breaks, or an empty text. A check the page does not know is
         * left to the server.
         */
        refusal: function (value, corrections, valueOf) {
            var i, correction, check, fault;

            for (i = 0; i < corrections.length; i++) {
                correction = corrections[i];
                check = correction && has(checks, correction.check) ? checks[correction.check] : undefined;
                fault = correction && check ? check(value, correction.terms, valueOf) : null;

                if (correction && fault) {
                    return fault.reduce(function (sentence, found, position) {
                        return sentence.replace('%' + (position + 1), function () {
                            return found;
                        });
                    }, correction.sentence);
                }
            }

            return '';
        },

        /**
         * The sentence for a number of refused fields, or an empty text for none
         */
        summary: function (count, sentences) {
            return count === 0 ? '' : sentences[Math.min(count, sentences.length) - 1] ?? '';
        }
    };

    return Object.freeze(module);
});
