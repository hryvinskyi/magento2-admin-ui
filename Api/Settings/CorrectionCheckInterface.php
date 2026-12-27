<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Api\Settings;

/**
 * Finds out whether a typed value keeps to a rule
 *
 * Registered in the global `di.xml` as an item of the `checks` argument of
 * `Hryvinskyi\AdminUi\Model\Settings\CorrectionPool`, under the name the corrections use. The page checks
 * `whole_number` and `greater_than` itself; any other check is the server's alone, and its sentence comes once the form
 * is sent.
 *
 * @api
 */
interface CorrectionCheckInterface
{
    /**
     * Find what is wrong with a value
     *
     * @param string $value The value as it was typed
     * @param array<string,int|string> $terms The terms of the correction
     * @param callable(string):(string|null) $valueOf The value another field, named by its path, will have once the
     *     form is saved; null for a value that is no text
     * @return list<string>|null null for a value that is right, or what stands for `%1` and on in the sentence
     */
    public function fault(string $value, array $terms, callable $valueOf): ?array;
}
