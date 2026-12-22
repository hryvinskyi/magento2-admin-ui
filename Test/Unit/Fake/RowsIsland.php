<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Test\Unit\Fake;

use Hryvinskyi\AdminUi\Api\Page\LoadingRowsInterface;

/**
 * The contract's island that also asks for grey rows while it loads
 */
class RowsIsland extends FixtureIsland implements LoadingRowsInterface
{
    /**
     * @param int $rows
     */
    public function __construct(private readonly int $rows)
    {
        parent::__construct();
    }

    /**
     * @inheritDoc
     */
    public function getLoadingRows(): int
    {
        return $this->rows;
    }
}
