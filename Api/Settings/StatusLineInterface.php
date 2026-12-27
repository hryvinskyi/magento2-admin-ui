<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Api\Settings;

/**
 * One line of a read-only status row in Stores › Configuration: what holds now in the scope the page shows
 *
 * @api
 */
interface StatusLineInterface
{
    /**
     * Get the line's sentences, translated; none leaves the line out
     *
     * @param int|null $websiteId The website the page shows, null for the default configuration and a store view
     * @param int|null $storeId The store view the page shows, null for a website or the default configuration
     * @return list<string>
     */
    public function getSentences(?int $websiteId, ?int $storeId): array;

    /**
     * Whether nothing is missing of what the line is about: its dot is green, or grey when something is
     *
     * @param int|null $websiteId
     * @param int|null $storeId
     * @return bool
     */
    public function isComplete(?int $websiteId, ?int $storeId): bool;
}
