/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    createUploadClient,
    isRequestError,
    type RequestErrorKind,
    type UploadClient,
    type UploadProgress,
    type UploadRequest,
} from '@hryvinskyi/admin-ui';

/** A request that sends nothing: the test plays the network's part. */
class FakeRequest implements UploadRequest {
    status = 0;
    responseText = '';
    responseURL = '';
    timeout = 0;
    method = '';
    url = '';
    body: FormData | null = null;
    aborted = false;
    readonly headers: Record<string, string> = {};
    private readonly heard = new Map<string, () => void>();
    private readonly up = new Map<string, (event: UploadProgress) => void>();
    readonly upload = {
        addEventListener: (type: string, listener: (event: UploadProgress) => void): void => void this.up.set(type, listener),
    };

    open(method: string, url: string): void {
        this.method = method;
        this.url = url;
        this.responseURL = url;
    }

    setRequestHeader(name: string, value: string): void {
        this.headers[name] = value;
    }

    addEventListener(type: string, listener: () => void): void {
        this.heard.set(type, listener);
    }

    send(body: FormData): void {
        this.body = body;
    }

    abort(): void {
        this.aborted = true;
    }

    goesUp(loaded: number, total: number): void {
        this.up.get('progress')?.({ lengthComputable: true, loaded, total });
    }

    goesUpUnmeasured(): void {
        this.up.get('progress')?.({ lengthComputable: false, loaded: 10, total: 0 });
    }

    isUp(): void {
        this.up.get('load')?.({ lengthComputable: true, loaded: 1, total: 1 });
    }

    ends(how: 'error' | 'timeout'): void {
        this.heard.get(how)?.();
    }

    answers(status: number, text: string, url: string = this.url): void {
        this.status = status;
        this.responseText = text;
        this.responseURL = url;
        this.heard.get('load')?.();
    }
}

const FILE = new File(['0123456789'], 'harbour.jpg', { type: 'image/jpeg' });

function sending(): { readonly client: UploadClient; readonly request: FakeRequest; readonly made: () => number } {
    const request = new FakeRequest();
    let made = 0;
    const client = createUploadClient({
        formKey: () => 'fk-123',
        baseUrl: 'https://admin.test/admin/',
        request: () => {
            made += 1;
            return request;
        },
    });
    return { client, request, made: () => made };
}

const signal = (): AbortSignal => new AbortController().signal;

async function failsWith(upload: Promise<unknown>, kind: RequestErrorKind, reason: string | null = null): Promise<void> {
    await assert.rejects(upload, (error: unknown) => {
        assert.ok(isRequestError(error), `expected a RequestError, got ${String(error)}`);
        assert.deepEqual([error.kind, error.reason], [kind, reason]);
        return true;
    });
}

describe('upload client', () => {
    it('posts the file as a form\'s file, the form key and the AJAX marker in the address, and answers the body', async () => {
        const { client, request } = sending();
        const answer = client.send('media/upload/', FILE, { signal: signal(), field: 'image', query: { folder: 'home' } });
        assert.equal(request.method, 'POST');
        assert.equal(request.url, 'https://admin.test/admin/media/upload/?folder=home&isAjax=true&form_key=fk-123');
        assert.deepEqual(request.headers, { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' });
        const sent = request.body?.get('image');
        assert.ok(sent instanceof File);
        assert.deepEqual([sent.name, sent.size], ['harbour.jpg', 10]);
        request.answers(200, '{"name":"harbour-1.jpg"}');
        assert.deepEqual(await answer, { name: 'harbour-1.jpg' });
    });

    it('reports whole percents from 0 to 100, each once and never back', async () => {
        const { client, request } = sending();
        const seen: number[] = [];
        const answer = client.send('upload/', FILE, { signal: signal(), onProgress: (percent) => seen.push(percent) });
        request.goesUpUnmeasured();
        request.goesUp(724, 1000);
        request.goesUp(724, 1000);
        request.goesUp(500, 1000);
        request.isUp();
        request.answers(200, '{}');
        await answer;
        assert.deepEqual(seen, [0, 72, 100]);
    });

    it('fails with the server\'s own sentence when the file is refused', async () => {
        const { client, request } = sending();
        const answer = client.send('upload/', FILE, { signal: signal() });
        request.answers(400, '{"error":"TIFF cannot be shown on a page."}');
        await failsWith(answer, 'rejected', 'TIFF cannot be shown on a page.');
    });

    it('fails as expired when the answer came from another address than the one asked', async () => {
        const { client, request } = sending();
        const answer = client.send('upload/', FILE, { signal: signal() });
        request.answers(200, '{}', 'https://admin.test/admin/');
        await failsWith(answer, 'expired');
    });

    it('fails as network when the connection is lost', async () => {
        const { client, request } = sending();
        const answer = client.send('upload/', FILE, { signal: signal() });
        request.ends('error');
        await failsWith(answer, 'network');
    });

    it('fails as timeout at the deadline, which grows with the file unless the caller names one', async () => {
        const small = sending();
        const answer = small.client.send('upload/', FILE, { signal: signal() });
        small.request.ends('timeout');
        await failsWith(answer, 'timeout');

        const large = sending();
        const film = new File([new Uint8Array(50 * 1024 * 1024)], 'film.mp4');
        void large.client.send('upload/', film, { signal: signal() });
        assert.ok(large.request.timeout >= 120_000, 'a file of 50 MB has two minutes at least');
        assert.ok(large.request.timeout > small.request.timeout);

        const named = sending();
        void named.client.send('upload/', FILE, { signal: signal(), timeoutMs: 5_000 });
        assert.equal(named.request.timeout, 5_000);
    });

    it('stops when the caller cancels: the request ends, no more progress, and the caller\'s own reason', async () => {
        const { client, request } = sending();
        const seen: number[] = [];
        const controller = new AbortController();
        const answer = client.send('upload/', FILE, { signal: controller.signal, onProgress: (percent) => seen.push(percent) });
        request.goesUp(40, 100);
        controller.abort();
        request.goesUp(90, 100);
        await assert.rejects(answer, (error: unknown) => {
            assert.equal(isRequestError(error), false);
            assert.ok(error === controller.signal.reason, 'the reason is the signal\'s own');
            return true;
        });
        assert.equal(request.aborted, true);
        assert.deepEqual(seen, [0, 40]);
    });

    it('sends nothing for a caller who had cancelled before', async () => {
        const { client, made } = sending();
        await assert.rejects(client.send('upload/', FILE, { signal: AbortSignal.abort() }));
        assert.equal(made(), 0);
    });
});
