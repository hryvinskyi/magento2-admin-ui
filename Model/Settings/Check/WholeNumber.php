<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Model\Settings\Check;

use Hryvinskyi\AdminUi\Api\Settings\CorrectionCheckInterface;

/**
 * The value is a whole number, not below `min` and not above `max` when they are given; spaces around it are allowed
 */
class WholeNumber implements CorrectionCheckInterface
{
    /**
     * @inheritDoc
     */
    public function fault(string $value, array $terms, callable $valueOf): ?array
    {
        $digits = trim($value);
        $isRight = ctype_digit($digits)
            && (int) $digits >= (int) ($terms['min'] ?? 0)
            && (int) $digits <= (int) ($terms['max'] ?? PHP_INT_MAX);

        return $isRight ? null : [];
    }
}
