<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Test\Integration\Settings;

use Hryvinskyi\AdminUi\Block\Adminhtml\Settings\CorrectionBanner;
use Hryvinskyi\AdminUi\Block\Adminhtml\Settings\StatusField;
use Hryvinskyi\AdminUi\Model\Settings\Correction;
use Hryvinskyi\AdminUi\Model\Settings\CorrectionPool;
use Hryvinskyi\AdminUi\Test\Unit\Fake\FixedStatusLine;
use Magento\Backend\Model\Auth;
use Magento\Config\Controller\Adminhtml\System\Config\Save as SaveController;
use Magento\Config\Model\Config;
use Magento\Config\Model\Config\Structure\Data as SettingsStructure;
use Magento\Framework\App\Area;
use Magento\Framework\App\Config\ReinitableConfigInterface;
use Magento\Framework\App\Config\Storage\WriterInterface;
use Magento\Framework\App\Request\Http as HttpRequest;
use Magento\Framework\App\RequestInterface;
use Magento\Framework\App\Response\Http as HttpResponse;
use Magento\Framework\Exception\ValidatorException;
use Magento\Framework\Message\ManagerInterface;
use Magento\Framework\Message\MessageInterface;
use Magento\Framework\ObjectManagerInterface;
use Magento\Framework\View\DesignInterface;
use Magento\Framework\View\LayoutInterface;
use Magento\Framework\View\Result\Page;
use Magento\Framework\View\Result\PageFactory;
use Magento\Store\Model\ScopeInterface;
use Magento\Store\Model\StoreManagerInterface;
use Magento\TestFramework\Bootstrap as TestBootstrap;
use Magento\TestFramework\Fixture\AppArea;
use Magento\TestFramework\Fixture\AppIsolation;
use Magento\TestFramework\Fixture\DbIsolation;
use Magento\TestFramework\Helper\Bootstrap;
use PHPUnit\Framework\TestCase;

/**
 * A section of Stores › Configuration that a module makes with the kit: a status row, and typed values with
 * corrections
 */
#[AppArea('adminhtml'), AppIsolation(true), DbIsolation(true)]
class SettingsPageTest extends TestCase
{
    private const SECTION = 'hui_sample';
    private const TABLET = 'hui_sample/screens/tablet';
    private const DESKTOP = 'hui_sample/screens/desktop';
    private const QUALITY = 'hui_sample/screens/quality';
    private const WHOLE = 'Enter a whole number of pixels.';
    private const AFTER = 'Desktop has to start after tablet, which starts at %1.';
    private const LIMITS = 'Enter a number from 1 to 100.';
    private const SCRIPT = 'Hryvinskyi_AdminUi/js/settings/correction-banner';

    /**
     * Sign in, and add the section with what the module behind it would register
     */
    protected function setUp(): void
    {
        $this->service(Auth::class)->login(TestBootstrap::ADMIN_NAME, TestBootstrap::ADMIN_PASSWORD);
        $this->objects()->configure([
            'HuiSampleEngines' => ['type' => FixedStatusLine::class, 'arguments' => [
                'sentences' => ['Two engines are installed.', 'Website {website}, store view {store}.'],
                'complete' => true,
            ]],
            'HuiSampleServer' => ['type' => FixedStatusLine::class, 'arguments' => [
                'sentences' => ['This server cannot make AVIF <pictures>.'],
                'complete' => false,
            ]],
            'HuiSampleSilent' => ['type' => FixedStatusLine::class, 'arguments' => [
                'sentences' => [],
                'complete' => true,
            ]],
            'HuiSampleStatus' => ['type' => StatusField::class, 'arguments' => ['lines' => [
                'engines' => ['instance' => 'HuiSampleEngines'],
                'silent' => ['instance' => 'HuiSampleSilent'],
                'server' => ['instance' => 'HuiSampleServer'],
            ]]],
            'HuiSampleDesktop' => ['type' => Correction::class, 'arguments' => [
                'path' => self::DESKTOP,
                'check' => 'whole_number',
                'sentence' => self::WHOLE,
            ]],
            'HuiSampleOrder' => ['type' => Correction::class, 'arguments' => [
                'path' => self::DESKTOP,
                'check' => 'greater_than',
                'sentence' => self::AFTER,
                'terms' => ['field' => self::TABLET],
            ]],
            'HuiSampleQuality' => ['type' => Correction::class, 'arguments' => [
                'path' => self::QUALITY,
                'check' => 'whole_number',
                'sentence' => self::LIMITS,
                'terms' => ['min' => 1, 'max' => 100],
            ]],
            CorrectionPool::class => ['arguments' => ['corrections' => [
                'hui_sample_desktop' => ['instance' => 'HuiSampleDesktop'],
                'hui_sample_order' => ['instance' => 'HuiSampleOrder'],
                'hui_sample_quality' => ['instance' => 'HuiSampleQuality'],
            ]]],
        ]);
        $this->service(SettingsStructure::class)->merge(['config' => ['system' => ['sections' => [
            self::SECTION => $this->element('section', self::SECTION, '', [
                'tab' => 'general',
                'resource' => 'Magento_Backend::admin',
                'children' => [
                    'state' => $this->element('group', 'state', self::SECTION, ['children' => [
                        'engines' => $this->element('field', 'engines', self::SECTION . '/state', [
                            'type' => 'text',
                            'frontend_model' => 'HuiSampleStatus',
                        ]),
                    ]]),
                    'screens' => $this->element('group', 'screens', self::SECTION, ['children' => [
                        'tablet' => $this->element('field', 'tablet', self::SECTION . '/screens', ['type' => 'text']),
                        'desktop' => $this->element('field', 'desktop', self::SECTION . '/screens', ['type' => 'text']),
                        'quality' => $this->element('field', 'quality', self::SECTION . '/screens', ['type' => 'text']),
                    ]]),
                ],
            ]),
        ]]]]);
    }

    protected function tearDown(): void
    {
        $this->service(Auth::class)->logout();
    }

    /**
     * The row beside it is an ordinary field of the same page, which has both the scope label and the checkbox
     */
    public function testAStatusRowPrintsItsLinesWithADotAndNothingToSet(): void
    {
        $website = (int) $this->service(StoreManagerInterface::class)->getWebsite('base')->getId();
        $page = $this->open(['section' => self::SECTION, 'website' => (string) $website]);
        $status = '//tr[@id="row_hui_sample_state_engines"]';
        $field = '//tr[@id="row_hui_sample_screens_tablet"]';

        self::assertSame(
            [
                sprintf('Two engines are installed. Website %d, store view none.', $website),
                'This server cannot make AVIF <pictures>.',
            ],
            array_map(
                static fn (\DOMElement $line): string => trim($line->textContent),
                $this->elements($page, $status . '//*[contains(@class, "hui-settings-status__text")]')
            )
        );
        self::assertSame(
            ['hui-settings-status__dot', 'hui-settings-status__dot hui-settings-status__dot--incomplete'],
            array_map(
                static fn (\DOMElement $dot): string => $dot->getAttribute('class'),
                $this->elements($page, $status . '//*[contains(@class, "hui-settings-status__dot")]')
            )
        );
        self::assertCount(
            1,
            $this->elements($page, '//link[contains(@href, "/Hryvinskyi_AdminUi/css/settings.css")]'),
            'the stylesheet that draws the dot'
        );
        $scopeLabel = '//*[@data-config-scope]';
        $inheritBox = '//input[@type="checkbox"]';
        self::assertSame(
            ['label of a field' => 1, 'box of a field' => 1, 'label of the status' => 0, 'box of the status' => 0],
            [
                'label of a field' => count($this->elements($page, $field . $scopeLabel)),
                'box of a field' => count($this->elements($page, $field . $inheritBox)),
                'label of the status' => count($this->elements($page, $status . $scopeLabel)),
                'box of the status' => count($this->elements($page, $status . $inheritBox)),
            ]
        );
    }

    /**
     * The script gets the rules the server keeps to, in the same order
     */
    public function testASectionWithCorrectionsHandsThemToTheScriptOfItsHiddenBanner(): void
    {
        $banners = $this->elements(
            $this->open(['section' => self::SECTION]),
            '//div[@hidden][@data-mage-init][.//*[@role="alert"]]'
        );
        self::assertCount(1, $banners);
        $init = json_decode($banners[0]->getAttribute('data-mage-init'), true, 16, JSON_THROW_ON_ERROR);
        self::assertIsArray($init);
        $config = $init[self::SCRIPT] ?? null;
        self::assertIsArray($config);
        self::assertSame('#config-edit-form', $config['form'] ?? null);
        self::assertEquals(
            [
                self::DESKTOP => [
                    ['check' => 'whole_number', 'terms' => [], 'sentence' => self::WHOLE],
                    ['check' => 'greater_than', 'terms' => ['field' => self::TABLET], 'sentence' => self::AFTER],
                ],
                self::QUALITY => [
                    ['check' => 'whole_number', 'terms' => ['min' => 1, 'max' => 100], 'sentence' => self::LIMITS],
                ],
            ],
            $config['corrections'] ?? null
        );
        self::assertIsArray($config['sentences'] ?? null);
        self::assertSame(
            [
                'The configuration was not saved. One field needs a correction; it is marked below.',
                'The configuration was not saved. 2 fields need a correction; they are marked below.',
            ],
            array_slice($config['sentences'], 0, 2)
        );

        $this->service(RequestInterface::class)->setParams(['section' => 'general']);
        $elsewhere = $this->service(LayoutInterface::class)->createBlock(CorrectionBanner::class);
        self::assertSame('', $elsewhere->toHtml(), 'a section without corrections has no banner');
    }

    /**
     * The form also gives a stored value back to the default, and that must not happen either
     */
    public function testAFormWithAWrongValueIsRefusedBeforeAnythingOfItIsStored(): void
    {
        $writer = $this->service(WriterInterface::class);
        $writer->save(self::TABLET, '768');
        $writer->save(self::DESKTOP, '1024');
        $this->service(ReinitableConfigInterface::class)->reinit();

        $refused = null;
        try {
            $this->save(['tablet' => ['inherit' => '1'], 'desktop' => ['value' => 'wide']]);
        } catch (ValidatorException $refusal) {
            $refused = $refusal->getMessage();
        }
        self::assertSame(['Desktop: ' . self::WHOLE, '768', '1024'], [$refused, ...$this->stored()]);

        $this->save(['tablet' => ['value' => '800'], 'desktop' => ['value' => '1200']]);
        self::assertSame(['800', '1200'], $this->stored());
    }

    /**
     * The browser checks no field that inherits its value, so a tablet raised over an inherited desktop passes there,
     * and these messages are all the person learns of it
     */
    public function testAPersonReadsTheSentenceOfEachWrongFieldThatTheBrowserLetPass(): void
    {
        $writer = $this->service(WriterInterface::class);
        $writer->save(self::TABLET, '768');
        $writer->save(self::DESKTOP, '1024');
        $this->service(ReinitableConfigInterface::class)->reinit();
        $website = (int) $this->service(StoreManagerInterface::class)->getWebsite('base')->getId();
        $request = $this->service(RequestInterface::class);
        self::assertInstanceOf(HttpRequest::class, $request);
        $request->setMethod(HttpRequest::METHOD_POST);
        $request->setParams(['section' => self::SECTION, 'website' => (string) $website]);
        $request->setPostValue('groups', ['screens' => ['fields' => [
            'tablet' => ['value' => '1100'],
            'desktop' => ['inherit' => '1'],
            'quality' => ['value' => '101'],
        ]]]);

        $this->service(SaveController::class)->execute();

        self::assertSame(
            [
                [MessageInterface::TYPE_ERROR, 'Desktop: Desktop has to start after tablet, which starts at 1100.'],
                [MessageInterface::TYPE_ERROR, 'Quality: ' . self::LIMITS],
            ],
            array_map(
                static fn (MessageInterface $message): array => [$message->getType(), $message->getText()],
                $this->service(ManagerInterface::class)->getMessages()->getItems()
            )
        );
        self::assertSame('768', $this->service(ReinitableConfigInterface::class)->getValue(
            self::TABLET,
            ScopeInterface::SCOPE_WEBSITES,
            $website
        ));
    }

    /**
     * @param array<string,array<string,string>> $fields
     */
    private function save(array $fields): void
    {
        $config = $this->objects()->create(Config::class, ['data' => [
            'section' => self::SECTION,
            'website' => null,
            'store' => null,
            'groups' => ['screens' => ['fields' => $fields]],
        ]]);
        self::assertInstanceOf(Config::class, $config);
        $config->save();
    }

    /**
     * @return array{mixed, mixed} the tablet's and the desktop's value in the database
     */
    private function stored(): array
    {
        $settings = $this->service(ReinitableConfigInterface::class);
        $settings->reinit();

        return [$settings->getValue(self::TABLET), $settings->getValue(self::DESKTOP)];
    }

    /**
     * Render the configuration page
     *
     * @param array<string,string> $params
     * @return \DOMXPath
     */
    private function open(array $params): \DOMXPath
    {
        $this->service(DesignInterface::class)->setDesignTheme('Magento/backend', Area::AREA_ADMINHTML);
        $this->service(RequestInterface::class)->setParams($params);
        $page = $this->service(PageFactory::class)->create();
        self::assertInstanceOf(Page::class, $page);
        $page->addHandle('adminhtml_system_config_edit');
        $response = $this->objects()->create(HttpResponse::class);
        self::assertInstanceOf(HttpResponse::class, $response);
        $page->renderResult($response);

        $document = new \DOMDocument();
        $errors = libxml_use_internal_errors(true);
        $document->loadHTML('<?xml encoding="UTF-8">' . $response->getBody());
        libxml_clear_errors();
        libxml_use_internal_errors($errors);

        return new \DOMXPath($document);
    }

    /**
     * @param \DOMXPath $page
     * @param string $expression
     * @return list<\DOMElement>
     */
    private function elements(\DOMXPath $page, string $expression): array
    {
        $nodes = $page->query($expression);

        return array_values(array_filter(
            $nodes === false ? [] : iterator_to_array($nodes),
            static fn (mixed $node): bool => $node instanceof \DOMElement
        ));
    }

    /**
     * An element of the settings' structure as the platform reads it from a module's `system.xml`
     *
     * @param string $kind
     * @param string $id
     * @param string $path The path of the element around it
     * @param array<string,mixed> $more
     * @return array<string,mixed>
     */
    private function element(string $kind, string $id, string $path, array $more): array
    {
        return $more + [
            'id' => $id,
            'path' => $path,
            '_elementType' => $kind,
            'label' => ucfirst($id),
            'sortOrder' => '10',
            'showInDefault' => '1',
            'showInWebsite' => '1',
            'showInStore' => '1',
        ];
    }

    /**
     * @template T of object
     * @param class-string<T> $type
     * @return T
     */
    private function service(string $type): object
    {
        $service = $this->objects()->get($type);
        self::assertInstanceOf($type, $service);

        return $service;
    }

    private function objects(): ObjectManagerInterface
    {
        return Bootstrap::getObjectManager();
    }
}
