<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Test\Unit\Fake;

use Hryvinskyi\AdminUi\Api\Settings\StatusLineInterface;

/**
 * A status line with fixed sentences, in which `{website}` and `{store}` stand for the scope it is asked for
 */
class FixedStatusLine implements StatusLineInterface
{
    /**
     * @param list<string> $sentences
     * @param bool $complete
     */
    public function __construct(
        private readonly array $sentences,
        private readonly bool $complete
    ) {
    }

    /**
     * @inheritDoc
     */
    public function getSentences(?int $websiteId, ?int $storeId): array
    {
        return array_map(
            static fn (string $sentence): string => strtr($sentence, [
                '{website}' => $websiteId === null ? 'none' : (string) $websiteId,
                '{store}' => $storeId === null ? 'none' : (string) $storeId,
            ]),
            $this->sentences
        );
    }

    /**
     * @inheritDoc
     */
    public function isComplete(?int $websiteId, ?int $storeId): bool
    {
        return $this->complete;
    }
}
