/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/** The headers that ask the admin for JSON. */
export declare const JSON_ANSWER_HEADERS: Readonly<Record<string, string>>;
export interface AdminAddress {
    /** What a relative address resolves against (the page's base URL). */
    readonly baseUrl: string;
    readonly query?: Readonly<Record<string, string>> | undefined;
    /** The form key of a request that writes; left out for one that only reads. */
    readonly formKey?: string | undefined;
}
export declare function adminAddress(url: string, { baseUrl, query, formKey }: AdminAddress): string;
/** An answer as it came. */
export interface AdminAnswer {
    readonly status: number;
    /** Whether it came from another address than the one asked. */
    readonly redirected: boolean;
    readonly text: string;
}
/**
 * The answer as data, or the failure it stands for. `answered` names the statuses outside the successes whose body is
 * the answer.
 */
export declare function readAnswer({ status, redirected, text }: AdminAnswer, answered: readonly number[]): unknown;
