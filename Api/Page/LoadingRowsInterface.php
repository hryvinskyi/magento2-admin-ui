<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Api\Page;

/**
 * An island, or the content of a module's page, whose page draws grey rows under its loading line until the island
 * starts
 *
 * Optional: an IslandInterface or a PageContentInterface that shows a list implements it as well. The page itself
 * draws the rows, so they are there with the first paint, before any script has run; the island replaces them with
 * its own first drawing, and takes them away when it cannot start.
 *
 * @api
 */
interface LoadingRowsInterface
{
    /**
     * Get how many grey rows the page draws while the island loads
     *
     * @return int 0 for none
     */
    public function getLoadingRows(): int;
}
