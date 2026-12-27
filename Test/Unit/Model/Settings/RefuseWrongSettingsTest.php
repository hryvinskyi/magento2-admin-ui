<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Test\Unit\Model\Settings;

use Hryvinskyi\AdminUi\Model\Settings\Check\GreaterThan;
use Hryvinskyi\AdminUi\Model\Settings\Check\WholeNumber;
use Hryvinskyi\AdminUi\Model\Settings\Correction;
use Hryvinskyi\AdminUi\Model\Settings\CorrectionPool;
use Hryvinskyi\AdminUi\Model\Settings\ValuesAfterSave;
use Hryvinskyi\AdminUi\Plugin\RefuseWrongSettings;
use Magento\Config\Model\Config;
use Magento\Config\Model\Config\Structure\Element\Field;
use Magento\Config\Model\Config\Structure\SearchInterface;
use Magento\Framework\App\Config\Initial;
use Magento\Framework\App\Config\ScopeConfigInterface;
use Magento\Framework\Exception\ValidatorException;
use Magento\Framework\Phrase;
use Magento\Store\Api\Data\StoreInterface;
use Magento\Store\Model\StoreManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * Settings that cannot be are not saved, whoever sends them: the server judges every value of the form by the rules
 * the page judged it by, and says the same sentence
 */
class RefuseWrongSettingsTest extends TestCase
{
    private const WHOLE = 'Enter a number from 1 to 100.';
    private const AFTER = 'Desktop has to start after tablet, which starts at %1.';

    /**
     * What stands above the scope that is saved: website 2 has a tablet of its own
     */
    private const ABOVE = [
        'default' => ['shop/screens/tablet' => '20', 'shop/screens/desktop' => '40'],
        'websites 2' => ['shop/screens/tablet' => '30', 'shop/screens/desktop' => '40'],
    ];

    /**
     * What the module ships
     */
    private const SHIPPED = ['shop' => ['screens' => ['tablet' => '10', 'desktop' => '15']]];

    /**
     * The labels of the fields as the settings' structure has them; a field that is not listed is not in it
     *
     * @var array<string,Phrase|string>
     */
    private array $labels = [];

    /**
     * The fields whose label was asked for
     *
     * @var list<string>
     */
    private array $lookedUp = [];

    /**
     * @return array<string,array{string,bool}>
     */
    public static function values(): array
    {
        return [
            'the least' => ['1', true],
            'the most' => ['100', true],
            'spaces around the number' => [' 55 ', true],
            'one under the least' => ['0', false],
            'one over the most' => ['101', false],
            'a fraction' => ['1.5', false],
            'nothing' => ['', false],
        ];
    }

    #[DataProvider('values')]
    public function testAWholeNumberWithinItsLimitsIsTaken(string $value, bool $taken): void
    {
        self::assertSame(
            $taken ? [] : [self::WHOLE],
            $this->refusals(['pictures' => ['quality' => ['value' => $value]]])
        );
    }

    /**
     * @return array<string,array{string,string,list<string>}>
     */
    public static function screens(): array
    {
        return [
            'one more than the other' => ['50', '51', []],
            'the same as the other' => ['50', '50', ['Desktop has to start after tablet, which starts at 50.']],
            'the other is no number, which has a sentence of its own' => ['x', '5', [self::WHOLE]],
            'no number, and no second sentence about it' => ['50', 'x', [self::WHOLE]],
        ];
    }

    /**
     * @param string $tablet
     * @param string $desktop
     * @param list<string> $refusals
     */
    #[DataProvider('screens')]
    public function testANumberThatFollowsAnotherIsGreaterThanIt(string $tablet, string $desktop, array $refusals): void
    {
        self::assertSame(
            $refusals,
            $this->refusals(['screens' => ['tablet' => ['value' => $tablet], 'desktop' => ['value' => $desktop]]])
        );
    }

    /**
     * An inherited value is judged as the value it will be: the one of the scope above, or what the module ships
     *
     * @return array<string,array{array<string,string>,string,list<string>}>
     */
    public static function scopes(): array
    {
        return [
            'a store view under the website it belongs to' => [
                ['store' => '5'],
                '25',
                ['Desktop has to start after tablet, which starts at 30.'],
            ],
            'a website under the default' => [
                ['website' => '2'],
                '19',
                ['Desktop has to start after tablet, which starts at 20.'],
            ],
            'the default, back to what the module ships' => [
                [],
                '10',
                ['Desktop has to start after tablet, which starts at 10.'],
            ],
        ];
    }

    /**
     * @param array<string,string> $scope
     * @param string $desktop
     * @param list<string> $refusals
     */
    #[DataProvider('scopes')]
    public function testAnInheritedValueCountsAsTheValueItWillBe(array $scope, string $desktop, array $refusals): void
    {
        $screens = ['tablet' => ['inherit' => '1'], 'desktop' => ['value' => $desktop]];

        self::assertSame($refusals, $this->refusals(['screens' => $screens], $scope));
    }

    /**
     * A field that another setting hides is not in the form, and a person could not correct it
     */
    public function testAFieldThatIsNotInTheFormIsNotJudged(): void
    {
        self::assertSame([], $this->refusals(['pictures' => ['other' => ['value' => 'x']]]));
    }

    /**
     * These lines stand over the page, away from their fields, so each says which one it is about
     */
    public function testEachSentenceStandsAfterTheLabelOfItsField(): void
    {
        $this->labels = [
            'shop/screens/tablet' => __('Tablet Starts At'),
            'shop/screens/desktop' => '',
            'shop/pictures/quality' => __('Quality of AVIF'),
        ];

        self::assertSame(
            ['Tablet Starts At: ' . self::WHOLE, self::WHOLE, 'Quality of AVIF: ' . self::WHOLE],
            $this->refusals([
                'screens' => ['tablet' => ['value' => 'x'], 'desktop' => ['value' => 'x']],
                'pictures' => ['quality' => ['value' => '']],
            ])
        );
    }

    /**
     * Every save of the configuration passes here, and nearly all of them are right
     */
    public function testNoLabelIsLookedUpForAFormThatIsRight(): void
    {
        $this->refusals(['pictures' => ['quality' => ['value' => 'x']]]);
        self::assertSame(['shop/pictures/quality'], $this->lookedUp);

        $this->lookedUp = [];
        $this->refusals(['pictures' => ['quality' => ['value' => '55']]]);
        self::assertSame([], $this->lookedUp);
    }

    /**
     * Save the form of the section and collect the sentences it is refused with
     *
     * @param array<string,array<string,array<string,string>>> $groups group → field → what the form sends for it
     * @param array<string,string> $scope
     * @return list<string>
     */
    private function refusals(array $groups, array $scope = []): array
    {
        $config = $this->getMockBuilder(Config::class)->disableOriginalConstructor()->onlyMethods([])->getMock();
        $config->setData(['section' => 'shop', 'groups' => array_map(
            static fn (array $fields): array => ['fields' => $fields],
            $groups
        )] + $scope);
        try {
            $this->plugin()->beforeSave($config);
        } catch (ValidatorException $refused) {
            return explode("\n", $refused->getMessage());
        }

        return [];
    }

    private function plugin(): RefuseWrongSettings
    {
        $limits = ['min' => 1, 'max' => 100];
        $pool = new CorrectionPool(
            [
                'tablet' => new Correction('shop/screens/tablet', 'whole_number', self::WHOLE, $limits),
                'desktop' => new Correction('shop/screens/desktop', 'whole_number', self::WHOLE, $limits),
                'after' => new Correction(
                    'shop/screens/desktop',
                    'greater_than',
                    self::AFTER,
                    ['field' => 'shop/screens/tablet']
                ),
                'quality' => new Correction('shop/pictures/quality', 'whole_number', self::WHOLE, $limits),
            ],
            ['whole_number' => new WholeNumber(), 'greater_than' => new GreaterThan()]
        );
        $scopes = $this->createStub(ScopeConfigInterface::class);
        $scopes->method('getValue')->willReturnCallback(
            static fn (string $path, string $scope = 'default', mixed $id = null): ?string
                => self::ABOVE[trim($scope . ' ' . (is_scalar($id) ? (string) $id : ''))][$path] ?? null
        );
        $shipped = $this->createStub(Initial::class);
        $shipped->method('getData')->willReturn(self::SHIPPED);
        $store = $this->createStub(StoreInterface::class);
        $store->method('getWebsiteId')->willReturn(2);
        $stores = $this->createStub(StoreManagerInterface::class);
        $stores->method('getStore')->willReturn($store);

        $structure = $this->createStub(SearchInterface::class);
        $structure->method('getElement')->willReturnCallback(function (string $path): ?Field {
            $this->lookedUp[] = $path;
            if (!isset($this->labels[$path])) {
                return null;
            }
            $field = $this->createStub(Field::class);
            $field->method('getLabel')->willReturn($this->labels[$path]);

            return $field;
        });

        return new RefuseWrongSettings($pool, new ValuesAfterSave($scopes, $shipped, $stores), $structure);
    }
}
