/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * What every request to the admin has in common, whatever carries it: the address with the admin's own parameters,
 * the headers, and what an answer means.
 *
 * The admin answers a refused form key or an expired session with a redirect to an HTML page unless the request says
 * it is AJAX, so every address carries `isAjax=true`. It reads the form key from the request parameters, so a request
 * that writes carries `form_key` in its address.
 */
import { RequestError } from '../domain/request-error.ts';

/** The headers that ask the admin for JSON. */
export const JSON_ANSWER_HEADERS: Readonly<Record<string, string>> = Object.freeze({
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
});

export interface AdminAddress {
    /** What a relative address resolves against (the page's base URL). */
    readonly baseUrl: string;
    readonly query?: Readonly<Record<string, string>> | undefined;
    /** The form key of a request that writes; left out for one that only reads. */
    readonly formKey?: string | undefined;
}

export function adminAddress(url: string, { baseUrl, query = {}, formKey }: AdminAddress): string {
    const target = new URL(url, baseUrl);
    for (const [name, value] of Object.entries(query)) {
        target.searchParams.set(name, value);
    }
    target.searchParams.set('isAjax', 'true');
    if (formKey !== undefined) {
        target.searchParams.set('form_key', formKey);
    }
    return target.href;
}

/** An answer as it came. */
export interface AdminAnswer {
    readonly status: number;
    /** Whether it came from another address than the one asked. */
    readonly redirected: boolean;
    readonly text: string;
}

type JsonText = { readonly ok: true; readonly value: unknown } | { readonly ok: false };

function readJson(text: string): JsonText {
    try {
        const value: unknown = JSON.parse(text);
        return { ok: true, value };
    } catch {
        return { ok: false };
    }
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** The reason a 400 answer gives: `error` as text, else `message` as text. */
function rejectionReason(body: JsonText): string | null {
    if (!body.ok || !isRecord(body.value)) {
        return null;
    }
    const { error, message } = body.value;
    if (typeof error === 'string' && error.trim() !== '') {
        return error;
    }
    return typeof message === 'string' && message.trim() !== '' ? message : null;
}

/** The admin's answers to an expired session (`ajaxExpired`) and to a refused form key (`error: true`). */
function isExpiredAnswer(value: unknown): boolean {
    if (!isRecord(value)) {
        return false;
    }
    const expired = value['ajaxExpired'];
    return (expired !== undefined && expired !== null && expired !== false && expired !== 0) || value['error'] === true;
}

/**
 * The answer as data, or the failure it stands for. `answered` names the statuses outside the successes whose body is
 * the answer.
 */
export function readAnswer({ status, redirected, text }: AdminAnswer, answered: readonly number[]): unknown {
    if (redirected) {
        throw new RequestError('expired');
    }
    const body = readJson(text);
    if (answered.includes(status) && body.ok && !isExpiredAnswer(body.value)) {
        return body.value;
    }
    if (status === 400) {
        throw new RequestError('rejected', rejectionReason(body));
    }
    if (status === 403) {
        throw new RequestError('forbidden');
    }
    if (status < 200 || status > 299) {
        throw new RequestError('server');
    }
    if (!body.ok || isExpiredAnswer(body.value)) {
        throw new RequestError('expired');
    }
    return body.value;
}
