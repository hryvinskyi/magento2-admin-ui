<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Test\Unit\Fake;

use Hryvinskyi\Icons\Api\PageGlyphsInterface;

/**
 * The glyphs a test gives the page to print
 */
class FixedPageGlyphs implements PageGlyphsInterface
{
    /**
     * The glyphs the shared page contract prints: one outlined glyph
     */
    public const CONTRACT = [
        'material-symbols-outlined' => [
            'viewBox' => '0 -960 960 960',
            'glyphs' => ['tune' => ['M120-200v-80h240v80H120Zm0-480v-80h400v80H120Z']],
        ],
    ];

    /**
     * @param array<string, array{viewBox: string, glyphs: array<string, non-empty-list<string>>}> $glyphs
     */
    public function __construct(private readonly array $glyphs = self::CONTRACT)
    {
    }

    /**
     * @inheritDoc
     */
    public function getGlyphs(): array
    {
        return $this->glyphs;
    }
}
