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
 * The value is greater than the one of the field `field` names; the sentence gets that other value
 *
 * Silent while either is no whole number: that is for a check of its own to say.
 */
class GreaterThan implements CorrectionCheckInterface
{
    /**
     * @inheritDoc
     */
    public function fault(string $value, array $terms, callable $valueOf): ?array
    {
        $digits = trim($value);
        $other = trim($valueOf((string) ($terms['field'] ?? '')) ?? '');
        if (!ctype_digit($digits) || !ctype_digit($other) || (int) $digits > (int) $other) {
            return null;
        }

        return [$other];
    }
}
