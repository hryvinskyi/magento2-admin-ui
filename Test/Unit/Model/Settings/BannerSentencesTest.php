<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Test\Unit\Model\Settings;

use Hryvinskyi\AdminUi\Model\Page\IcuPluralCategories;
use Hryvinskyi\AdminUi\Model\Page\PluralPhrases;
use Hryvinskyi\AdminUi\Model\Settings\BannerSentences;
use Hryvinskyi\AdminUi\Test\Unit\Fake\DictionaryRenderer;
use Hryvinskyi\AdminUi\Test\Unit\Fake\TranslatorFake;
use Magento\Framework\Phrase;
use Magento\Framework\Phrase\RendererInterface;
use PHPUnit\Framework\TestCase;

/**
 * The banner over a settings page names the number of wrong fields, also where a language words 21 the way it words 1
 */
class BannerSentencesTest extends TestCase
{
    /**
     * @var RendererInterface
     */
    private RendererInterface $renderer;

    protected function setUp(): void
    {
        $this->renderer = Phrase::getRenderer();
    }

    protected function tearDown(): void
    {
        Phrase::setRenderer($this->renderer);
    }

    public function testOnlyOneFieldIsSpokenOfWithoutItsNumber(): void
    {
        $start = 'The configuration was not saved. ';
        Phrase::setRenderer(new DictionaryRenderer([
            $start . 'One field needs a correction; it is marked below.' => 'Одне поле',
            $start . '%1 field needs a correction; it is marked below.' => '%1 поле',
            $start . '%1 fields need a correction; they are marked below.' => '%1 поля (дріб)',
            $start . '%1 fields need a correction; they are marked below. [plural:few]' => '%1 поля',
            $start . '%1 fields need a correction; they are marked below. [plural:many]' => '%1 полів',
        ]));
        $sentences = (new BannerSentences(
            new PluralPhrases(new TranslatorFake('uk_UA'), new IcuPluralCategories())
        ))->upTo(21);

        self::assertCount(21, $sentences);
        self::assertSame(
            ['Одне поле', '2 поля', '5 полів', '21 поле'],
            [$sentences[0], $sentences[1], $sentences[4], $sentences[20]]
        );
    }
}
