<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Block\Adminhtml\Settings;

use Hryvinskyi\AdminUi\Api\Settings\CorrectionInterface;
use Hryvinskyi\AdminUi\Api\Settings\CorrectionPoolInterface;
use Hryvinskyi\AdminUi\Model\Settings\BannerSentencesInterface;
use Magento\Framework\Serialize\SerializerInterface;
use Magento\Framework\View\Element\AbstractBlock;
use Magento\Framework\View\Element\Context;

/**
 * The banner of a section of Stores › Configuration that was not saved, hidden until the browser finds a wrong value,
 * with the corrections its script checks the fields by; nothing on a section without corrections
 */
class CorrectionBanner extends AbstractBlock
{
    private const SCRIPT = 'Hryvinskyi_AdminUi/js/settings/correction-banner';
    private const FORM = '#config-edit-form';

    /**
     * How many wrong fields the banner can count: more than a person types values into on one page
     */
    private const MOST_FIELDS = 40;

    /**
     * @param Context $context
     * @param CorrectionPoolInterface $corrections
     * @param BannerSentencesInterface $sentences
     * @param SerializerInterface $serializer
     * @param array<string,mixed> $data
     */
    public function __construct(
        Context $context,
        private readonly CorrectionPoolInterface $corrections,
        private readonly BannerSentencesInterface $sentences,
        private readonly SerializerInterface $serializer,
        array $data = []
    ) {
        parent::__construct($context, $data);
    }

    /**
     * The hidden banner, or nothing
     *
     * @return string
     */
    protected function _toHtml()
    {
        $section = $this->getRequest()->getParam('section');
        $corrections = is_string($section) ? $this->corrections->ofSection($section) : [];
        if ($corrections === []) {
            return '';
        }
        $mount = (string) $this->serializer->serialize([self::SCRIPT => [
            'form' => self::FORM,
            'corrections' => array_map(
                fn (array $ofField): array => array_map($this->forScript(...), $ofField),
                $corrections
            ),
            'sentences' => $this->sentences->upTo(self::MOST_FIELDS),
        ]]);

        return '<div class="messages" hidden data-mage-init="' . $this->_escaper->escapeHtmlAttr($mount) . '">'
            . '<div class="message message-error error" role="alert"><div data-role="sentence"></div></div></div>';
    }

    /**
     * A correction as the script reads it, with `%1` still in its translated sentence
     *
     * @param CorrectionInterface $correction
     * @return array{check: string, terms: array<string,int|string>, sentence: string}
     */
    private function forScript(CorrectionInterface $correction): array
    {
        return [
            'check' => $correction->getCheck(),
            'terms' => $correction->getTerms(),
            'sentence' => __($correction->getSentence())->render(),
        ];
    }
}
