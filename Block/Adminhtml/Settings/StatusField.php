<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Block\Adminhtml\Settings;

use Hryvinskyi\AdminUi\Api\Settings\StatusLineInterface;
use Magento\Backend\Block\Template\Context;
use Magento\Config\Block\System\Config\Form\Field;
use Magento\Framework\Data\Form\Element\AbstractElement;
use Magento\Framework\View\Helper\SecureHtmlRenderer;

/**
 * A read-only row of Stores › Configuration: status lines in a box, each with its dot, for the scope the page shows
 *
 * There is nothing to save, so the row has no scope label and no box to inherit the value with. A module makes a
 * virtual type of this block with its own `lines` in the global `di.xml` and names it as the `frontend_model` of a
 * field in `system.xml`.
 */
class StatusField extends Field
{
    /**
     * @param Context $context
     * @param array<string,StatusLineInterface> $lines Printed in this order
     * @param array<string,mixed> $data
     * @param SecureHtmlRenderer|null $secureRenderer
     */
    public function __construct(
        Context $context,
        private readonly array $lines = [],
        array $data = [],
        ?SecureHtmlRenderer $secureRenderer = null
    ) {
        parent::__construct($context, $data, $secureRenderer);
    }

    /**
     * The status box; a line without sentences is left out
     *
     * @param AbstractElement $element
     * @return string
     */
    protected function _getElementHtml(AbstractElement $element)
    {
        $websiteId = $this->idFromAddress('website');
        $storeId = $this->idFromAddress('store');
        $html = '';
        foreach ($this->lines as $line) {
            $sentences = $line->getSentences($websiteId, $storeId);
            if ($sentences !== []) {
                $html .= $this->lineHtml($sentences, $line->isComplete($websiteId, $storeId));
            }
        }

        return '<div class="hui-settings-status" id="' . $this->_escaper->escapeHtmlAttr($element->getHtmlId()) . '">'
            . $html . '</div>';
    }

    /**
     * A read-only row has no value to inherit
     *
     * @param AbstractElement $element
     * @return bool
     */
    protected function _isInheritCheckboxRequired(AbstractElement $element)
    {
        return false;
    }

    /**
     * A read-only row is not set in any scope
     *
     * @param AbstractElement $element
     * @return string
     */
    protected function _renderScopeLabel(AbstractElement $element)
    {
        return '';
    }

    /**
     * One line with its dot
     *
     * @param list<string> $sentences
     * @param bool $isComplete
     * @return string
     */
    private function lineHtml(array $sentences, bool $isComplete): string
    {
        $dot = 'hui-settings-status__dot' . ($isComplete ? '' : ' hui-settings-status__dot--incomplete');

        return '<div class="hui-settings-status__line"><span class="' . $dot . '" aria-hidden="true"></span>'
            . '<span class="hui-settings-status__text">'
            . $this->_escaper->escapeHtml(implode(' ', $sentences))
            . '</span></div>';
    }

    /**
     * The id of the website or store view in the page's address
     *
     * @param string $param
     * @return int|null null when the page shows none
     */
    private function idFromAddress(string $param): ?int
    {
        $id = $this->getRequest()->getParam($param);

        return is_numeric($id) ? (int) $id : null;
    }
}
