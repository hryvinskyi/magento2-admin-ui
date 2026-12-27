/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * Sends one file to the admin and reports how much of it is up, which `fetch` cannot do: the request is an
 * `XMLHttpRequest`, made anew for each file by the factory the page hands in (`() => new XMLHttpRequest()`).
 *
 * - The file goes as the file of a form (`file` unless the caller names another field), under its own name. The
 *   address and the answer follow the rules of every admin request: `form_key` and `isAjax` in the query, and the
 *   failures of the JSON client, a `RequestError` of the same kinds.
 * - `onProgress` hears whole percents, 0 at the start and 100 when the last byte is up, each once and never back. At
 *   100 the server still has the file to work on; the promise settles with its answer.
 * - Aborting the caller's signal ends the request: the promise rejects with the signal's own reason, and no progress
 *   follows. Nothing is sent for a signal aborted before.
 * - The deadline covers the whole request and grows with the file, so a large one on a slow line is not cut off.
 * - Nothing is retried: sending the file again is the caller's decision.
 */
import { RequestError, type RequestErrorKind } from '../domain/request-error.ts';
import { adminAddress, JSON_ANSWER_HEADERS, readAnswer } from './admin-answer.ts';

/** How far the body of a request is up. */
export interface UploadProgress {
    readonly lengthComputable: boolean;
    readonly loaded: number;
    readonly total: number;
}

/** The part of an `XMLHttpRequest` the client uses. */
export interface UploadRequest {
    readonly status: number;
    readonly responseText: string;
    /** The address the answer came from, after any redirects. */
    readonly responseURL: string;
    timeout: number;
    readonly upload: {
        addEventListener(type: 'progress' | 'load', listener: (event: UploadProgress) => void): void;
    };
    open(method: string, url: string): void;
    setRequestHeader(name: string, value: string): void;
    addEventListener(type: 'load' | 'error' | 'timeout', listener: () => void): void;
    send(body: FormData): void;
    abort(): void;
}

export interface UploadClientOptions {
    /** The admin form key valid now; read for every file. */
    readonly formKey: () => string;
    /** What relative URLs resolve against (the page's base URL). */
    readonly baseUrl: string;
    /** A new request for each file. */
    readonly request: () => UploadRequest;
}

export interface UploadOptions {
    readonly signal: AbortSignal;
    /** Whole percents of the file that are up, from 0 to 100. */
    readonly onProgress?: ((percent: number) => void) | undefined;
    /** The form field the file goes in; `file` when left out. */
    readonly field?: string | undefined;
    /** Query parameters added to the URL. */
    readonly query?: Readonly<Record<string, string>> | undefined;
    /** The deadline; one that grows with the file when left out. */
    readonly timeoutMs?: number | undefined;
    /** Statuses outside the successes whose JSON body is the answer. */
    readonly answered?: readonly number[] | undefined;
}

export interface UploadClient {
    /** Sends the file and answers the server's JSON, for the caller to parse. */
    send(url: string, file: File, options: UploadOptions): Promise<unknown>;
}

/** What the server has for its own work, whatever the size of the file. */
const BASE_DEADLINE_MS = 30_000;

/** The slowest line a file is waited for, in bytes a second. */
const SLOWEST_LINE = 128 * 1024;

const deadlineFor = (file: File): number => BASE_DEADLINE_MS + Math.ceil(file.size / SLOWEST_LINE) * 1_000;

/** Passes on each percent once, and none lower than the one before. */
function risingOnly(report: (percent: number) => void): (percent: number) => void {
    let last = -1;
    return (percent) => {
        if (percent > last) {
            last = percent;
            report(percent);
        }
    };
}

export function createUploadClient({ formKey, baseUrl, request: newRequest }: UploadClientOptions): UploadClient {
    const send = async (url: string, file: File, options: UploadOptions): Promise<unknown> => {
        const { signal, onProgress, field = 'file', query, timeoutMs = deadlineFor(file), answered = [] } = options;
        signal.throwIfAborted();

        const address = adminAddress(url, { baseUrl, query, formKey: formKey() });
        const body = new FormData();
        body.append(field, file, file.name);

        const request = newRequest();
        const finished = new AbortController();
        const progress = risingOnly((percent) => {
            if (!finished.signal.aborted) {
                onProgress?.(percent);
            }
        });
        const answer = new Promise<void>((resolve, reject) => {
            const failAs = (kind: RequestErrorKind) => (): void => reject(new RequestError(kind));
            request.addEventListener('load', () => resolve());
            request.addEventListener('error', failAs('network'));
            request.addEventListener('timeout', failAs('timeout'));
            signal.addEventListener('abort', () => {
                finished.abort();
                reject(signal.reason);
                request.abort();
            }, { once: true, signal: finished.signal });
        });
        request.upload.addEventListener('progress', ({ lengthComputable, loaded, total }) => {
            if (lengthComputable && total > 0) {
                progress(Math.floor((loaded / total) * 100));
            }
        });
        request.upload.addEventListener('load', () => progress(100));

        request.open('POST', address);
        for (const [name, value] of Object.entries(JSON_ANSWER_HEADERS)) {
            request.setRequestHeader(name, value);
        }
        request.timeout = timeoutMs;
        progress(0);
        request.send(body);
        try {
            await answer;
        } finally {
            finished.abort();
        }
        return readAnswer({
            status: request.status,
            redirected: request.responseURL !== address,
            text: request.responseText,
        }, answered);
    };
    return Object.freeze({ send });
}
