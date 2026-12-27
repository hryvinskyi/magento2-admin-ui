<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Model\Settings;

/**
 * What the banner says over a settings page that was not saved
 */
interface BannerSentencesInterface
{
    /**
     * Get the sentence for one wrong field, for two, and so on, in the admin's language
     *
     * @param int $most The largest number of fields
     * @return list<string>
     */
    public function upTo(int $most): array;
}
