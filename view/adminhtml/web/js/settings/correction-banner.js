/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
// @ts-check

/**
 * A section of Stores › Configuration tells which fields keep it from being saved: each wrong value has its sentence
 * under the field, and the banner over the page says how many fields need a correction
 *
 * Mounted on the banner. The form is the platform's: it runs the rules when it is sent, marks the fields, opens their
 * groups and stays on the page. The banner goes with the first change after it, as its number may no longer be right.
 */
define([
    'jquery',
    'Hryvinskyi_AdminUi/js/settings/corrections',
    'jquery/validate'
], function (
    /** @type {import('Hryvinskyi_AdminUi/js/settings/correction-banner').Library} */ $,
    /** @type {import('Hryvinskyi_AdminUi/js/settings/corrections').Corrections} */ corrections
) {
    'use strict';

    /** The rule's name, which is also the class a field carries to be checked by it */
    var RULE = 'hui-settings-correction';

    /**
     * @param {import('Hryvinskyi_AdminUi/js/settings/correction-banner').Config} config
     * @param {HTMLElement} banner
     */
    return function (config, banner) {
        var text = banner.querySelector('[data-role="sentence"]'),
            /** @type {Map<string, import('Hryvinskyi_AdminUi/js/settings/corrections').CorrectionList>} */
            byField = new Map();

        /**
         * The control of a field: the platform makes its id of the field's path
         *
         * @param {string} path
         * @returns {import('Hryvinskyi_AdminUi/js/settings/correction-banner').Control | null}
         */
        function control(path) {
            return /** @type {HTMLInputElement | null} */ (
                banner.ownerDocument.getElementById(path.replaceAll('/', '_'))
            );
        }

        /**
         * @param {string} value
         * @param {import('Hryvinskyi_AdminUi/js/settings/correction-banner').Control} field
         * @returns {string} An empty text for a value that is right
         */
        function refusal(value, field) {
            return corrections.refusal(value, byField.get(field.id) ?? [], function (path) {
                return control(path)?.value;
            });
        }

        /**
         * Show a sentence in the banner, or hide the banner without one
         *
         * @param {string} sentence
         */
        function say(sentence) {
            banner.hidden = sentence === '';

            if (text) {
                text.textContent = sentence;
            }
        }

        $.validator.addMethod(RULE, function (value, field) {
            return refusal(value, field) === '';
        }, function (_parameters, field) {
            return refusal(field.value, field);
        });

        Object.entries(config.corrections).forEach(function (entry) {
            var field = control(entry[0]);

            if (field) {
                byField.set(field.id, entry[1]);
                field.classList.add(RULE);
            }
        });

        $(config.form)
            .on('invalid-form.huiSettings', function (_event, validator) {
                say(corrections.summary(validator.errorList.length, config.sentences));
            })
            .on('input.huiSettings change.huiSettings', function () {
                say('');
            });
    };
});
