/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/*
 * The type surface of the scripts of a settings page, under the module ids the admin's RequireJS loads them by.
 */

declare module 'Hryvinskyi_AdminUi/js/settings/corrections' {
    /** What a check needs to know; a number may be written as a text, as `di.xml` gives it */
    export type Terms = Readonly<Record<string, string | number>>;

    /** The value of a field by its path, `undefined` when the page has no such field */
    export type ValueOf = (path: string) => string | undefined;

    /** null for a value that is right, or what stands for `%1` and on in the sentence */
    export type Check = (value: string, terms: Terms, valueOf: ValueOf) => readonly string[] | null;

    export interface Correction {
        readonly check: string;
        readonly terms: Terms;
        readonly sentence: string;
    }

    export type CorrectionList = readonly Correction[];

    export interface Corrections {
        refusal(value: string, corrections: CorrectionList, valueOf: ValueOf): string;
        summary(count: number, sentences: readonly string[]): string;
    }
}

declare module 'Hryvinskyi_AdminUi/js/settings/correction-banner' {
    import type {CorrectionList} from 'Hryvinskyi_AdminUi/js/settings/corrections';

    /** What the page hands the script: the form, the corrections by field path, the banner's sentence for one, two… */
    export interface Config {
        readonly form: string;
        readonly corrections: Readonly<Record<string, CorrectionList>>;
        readonly sentences: readonly string[];
    }

    /** A field of the form, as far as the script uses it */
    export type Control = Pick<HTMLInputElement, 'id' | 'value' | 'classList'>;

    /** The refused fields of a form that was not sent */
    export interface Validator {
        readonly errorList: ReadonlyArray<{readonly element: {readonly id: string}}>;
    }

    /** The form's events, as the platform's library binds them */
    export interface Form {
        on(events: string, listener: (event: unknown, validator: Validator) => void): Form;
    }

    /** The platform's DOM library with its form validation, as far as the script uses it */
    export interface Library {
        (selector: string): Form;
        readonly validator: {
            addMethod(
                name: string,
                check: (value: string, field: Control) => boolean,
                message: (parameters: unknown, field: Control) => string
            ): void;
        };
    }
}
