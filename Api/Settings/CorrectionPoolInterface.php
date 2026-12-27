<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Api\Settings;

/**
 * The rules of every module for the fields of Stores › Configuration
 *
 * @api
 */
interface CorrectionPoolInterface
{
    /**
     * Get the corrections of one section, by the path of the field, in the order they are checked
     *
     * @param string $section
     * @return array<string,non-empty-list<CorrectionInterface>>
     */
    public function ofSection(string $section): array;

    /**
     * Check values and get the sentence of each field whose value is wrong
     *
     * @param array<string> $paths The fields to check, as `section/group/field`
     * @param callable(string):(string|null) $valueOf The value of a field by its path; null is not checked
     * @return array<string,string> path → sentence, translated
     */
    public function refusals(array $paths, callable $valueOf): array;
}
