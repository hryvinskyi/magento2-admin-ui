/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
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
export declare function createUploadClient({ formKey, baseUrl, request: newRequest }: UploadClientOptions): UploadClient;
