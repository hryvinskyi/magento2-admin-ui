/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/*
 * The type surface of the admin POST helper, under the module id the admin's RequireJS loads it by.
 */

declare module 'Hryvinskyi_AdminUi/js/admin-post' {
    /**
     * What one POST came to: `answered` with the status and the body read as JSON (`undefined` when the body is not
     * JSON), `failed` when no answer could be read in time, `aborted` when the caller gave up
     */
    export type Reply =
        | { readonly kind: 'answered'; readonly status: number; readonly json: unknown }
        | { readonly kind: 'failed' }
        | { readonly kind: 'aborted' };

    /** The parts of the browser's `AbortSignal` the helper uses; `any` is missing on older browsers */
    export interface SignalFactory {
        timeout(milliseconds: number): AbortSignal;
        readonly any?: ((signals: AbortSignal[]) => AbortSignal) | undefined;
    }

    /** One signal that aborts with either of two, and the step that stops listening to both */
    export interface CombinedSignal {
        readonly signal: AbortSignal;
        release(): void;
    }

    /** Form fields as name and value pairs, in the order they are sent */
    export type Fields = ReadonlyArray<readonly [string, string]>;

    /** What a page hands the helper: the browser's `fetch` and `AbortSignal`, and the deadline of each POST */
    export interface PostOptions {
        readonly fetch: (url: string, init: RequestInit) => Promise<Response>;
        readonly AbortSignal: SignalFactory;
        readonly timeoutMs?: number | undefined;
    }

    /** Posts the fields to the address; the promise always resolves */
    export type Post = (url: string, fields: Fields, signal?: AbortSignal | null) => Promise<Reply>;

    /** The module: `create` builds the post function of one page */
    export interface AdminPost {
        create(options: PostOptions): Post;
    }
}
