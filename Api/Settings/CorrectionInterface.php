<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Api\Settings;

/**
 * A rule for the value of one field in Stores › Configuration, and the sentence for a value that breaks it
 *
 * The rule is checked by the page before the form is sent, and by the server again before anything is stored.
 *
 * Registered in the global `di.xml` as an item of the `corrections` argument of
 * `Hryvinskyi\AdminUi\Model\Settings\CorrectionPool`; a virtual type of `Hryvinskyi\AdminUi\Model\Settings\Correction`
 * is enough. A field with several rules shows the sentence of the first one it breaks, in the order of the items.
 *
 * @api
 */
interface CorrectionInterface
{
    /**
     * Get the field, as `section/group/field` of `system.xml`
     *
     * The field stands directly in a group of the section and has no `config_path` of its own.
     *
     * @return string
     */
    public function getPath(): string;

    /**
     * Get the name of the check, such as `whole_number`
     *
     * @return string
     */
    public function getCheck(): string;

    /**
     * Get what the check needs to know, such as `min` and `max`
     *
     * @return array<string,int|string>
     */
    public function getTerms(): array;

    /**
     * Get the English sentence under the field, translated where it is shown; `%1` stands for what the check found
     *
     * @return string
     */
    public function getSentence(): string;
}
