<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Model\Settings;

use Magento\Config\Model\Config;

/**
 * What the settings of a section will be once a form of Stores › Configuration is saved
 */
interface ValuesAfterSaveInterface
{
    /**
     * Get the fields the form holds, as `section/group/field`
     *
     * @param Config $form
     * @return list<string>
     */
    public function getFields(Config $form): array;

    /**
     * Get the value a setting will have in the scope of the form
     *
     * @param Config $form
     * @param string $path `section/group/field`
     * @return string|null null for a value that is no text, or that is not set anywhere
     */
    public function getValue(Config $form, string $path): ?string;
}
