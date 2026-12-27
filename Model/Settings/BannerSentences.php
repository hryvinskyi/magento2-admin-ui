<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Model\Settings;

use Hryvinskyi\AdminUi\Api\Page\PluralPhrasesInterface;

/**
 * Words the banner by the plural rules of the admin's language
 *
 * Exactly one field has a sentence without a number. The form for one with a number stays beside it, because some
 * languages use that form for 21 and 31 too.
 */
class BannerSentences implements BannerSentencesInterface
{
    /**
     * @param PluralPhrasesInterface $plurals
     */
    public function __construct(
        private readonly PluralPhrasesInterface $plurals
    ) {
    }

    /**
     * @inheritDoc
     */
    public function upTo(int $most): array
    {
        $sentences = [
            __('The configuration was not saved. One field needs a correction; it is marked below.')->render(),
        ];
        for ($count = 2; $count <= $most; $count++) {
            $sentences[] = $this->plurals->sentence(
                $count,
                __('The configuration was not saved. %1 field needs a correction; it is marked below.', $count),
                __('The configuration was not saved. %1 fields need a correction; they are marked below.', $count)
            );
        }

        return $sentences;
    }
}
