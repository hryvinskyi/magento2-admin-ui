/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The kit as a test provides it: a translator over the kit's phrases that records every key it is asked for and
 * every key it lacks, the glyphs a page would print for the kit's icons (made by the kit's test entry), and a render
 * that wraps the tree in the `KitProvider` and the glyphs' provider.
 *
 * The phrases are the kit's shared list (`Test/_contract/kit-phrases.json`, `{"keys": [...]}`), each its own key as
 * text, so a test that finds something by its words finds it by the key.
 */
import { readFileSync } from 'node:fs';
import { render, type RenderResult } from '@testing-library/preact';
import type { ComponentChildren, JSX } from 'preact';
import { createTranslator, ICON_NAMES, KitProvider, type Kit } from '@hryvinskyi/admin-ui';
import { createTestGlyphs } from '@hryvinskyi/admin-ui/testing';

const KIT_PHRASES = new URL('../../../../Test/_contract/kit-phrases.json', import.meta.url);

/** The kit's phrase keys, as the shared list holds them. */
export const KIT_PHRASE_KEYS: readonly string[] = readKitKeys();

function readKitKeys(): readonly string[] {
    const value: unknown = JSON.parse(readFileSync(KIT_PHRASES, 'utf8'));
    const keys: unknown = typeof value === 'object' && value !== null ? Reflect.get(value, 'keys') : undefined;
    if (!Array.isArray(keys) || !keys.every((key: unknown): key is string => typeof key === 'string')) {
        throw new Error(`${KIT_PHRASES.pathname}: expected {"keys": [string, ...]}`);
    }
    return Object.freeze([...keys]);
}

/** The phrases a kit was asked for, and the keys it lacked. */
export interface PhraseLog {
    readonly asked: Set<string>;
    readonly missing: Set<string>;
}

export const phraseLog = (): PhraseLog => ({ asked: new Set(), missing: new Set() });

/** Phrases that record each key whose text is read. */
class RecordedPhrases extends Map<string, string> {
    private readonly log: PhraseLog;

    constructor(phrases: Iterable<readonly [string, string]>, log: PhraseLog) {
        super(phrases);
        this.log = log;
    }

    override get(key: string): string | undefined {
        this.log.asked.add(key);
        return super.get(key);
    }
}

/**
 * A kit in English locale whose phrases are the shared list's keys, each its own text unless `texts` gives it one,
 * recorded in `log`.
 */
export function testKit(log: PhraseLog = phraseLog(), texts: Readonly<Record<string, string>> = {}): Kit {
    return {
        locale: 'en_US',
        translator: createTranslator({
            locale: 'en_US',
            phrases: new RecordedPhrases(KIT_PHRASE_KEYS.map((key): [string, string] => [key, texts[key] ?? key]), log),
            onMissing: (key: string): void => void log.missing.add(key),
        }),
    };
}

/** The glyphs the kit's tests draw besides the kit's own: the outlined ones, then those also printed filled. */
const DRAWN_BY_TESTS = ['web', 'inventory', 'check_circle', 'remove_circle'];
const FILLED_BY_TESTS = ['check_circle', 'remove_circle', 'error', 'info', 'warning'];

/** A page's glyphs for the kit's own names and the tests' names, each a path of its own, the filled ones too. */
const glyphs = createTestGlyphs([...ICON_NAMES, ...DRAWN_BY_TESTS], FILLED_BY_TESTS);

/** The path `Icon` draws for a name among the test glyphs, to tell which glyph an element holds. */
export const { glyphPath } = glyphs;

/** Renders `ui` inside a `KitProvider` holding `kit` and the provider of the test glyphs. */
export function renderWithKit(ui: JSX.Element, kit: Kit = testKit()): RenderResult {
    const Wrapper = ({ children }: { readonly children?: ComponentChildren }): JSX.Element =>
        <KitProvider kit={kit}><glyphs.Provider>{children}</glyphs.Provider></KitProvider>;
    return render(ui, { wrapper: Wrapper });
}
