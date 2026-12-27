<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Model\Settings;

use Magento\Config\Model\Config;
use Magento\Framework\App\Config\Initial;
use Magento\Framework\App\Config\ScopeConfigInterface;
use Magento\Store\Model\ScopeInterface;
use Magento\Store\Model\StoreManagerInterface;

/**
 * Reads a setting from the form, or from where it will come once the form is saved
 *
 * - typed in the form: as it was typed;
 * - inherited in the form: from the scope above, or for the default configuration from what the modules ship;
 * - not in the form, such as a field another setting hides: as it is now.
 */
class ValuesAfterSave implements ValuesAfterSaveInterface
{
    /**
     * @param ScopeConfigInterface $settings
     * @param Initial $shipped
     * @param StoreManagerInterface $stores
     */
    public function __construct(
        private readonly ScopeConfigInterface $settings,
        private readonly Initial $shipped,
        private readonly StoreManagerInterface $stores
    ) {
    }

    /**
     * @inheritDoc
     */
    public function getFields(Config $form): array
    {
        return array_keys($this->submitted($form));
    }

    /**
     * @inheritDoc
     */
    public function getValue(Config $form, string $path): ?string
    {
        $field = $this->submitted($form)[$path] ?? null;
        if ($field === null) {
            return $this->current($form, $path);
        }

        return empty($field['inherit']) ? $this->text($field['value'] ?? '') : $this->inherited($form, $path);
    }

    /**
     * The fields of the form with what it sends for each
     *
     * @param Config $form
     * @return array<string,array<array-key,mixed>> path → `value` or `inherit`
     */
    private function submitted(Config $form): array
    {
        $fields = [];
        $groups = $form->getData('groups');
        foreach (is_array($groups) ? $groups : [] as $group => $sent) {
            $inGroup = is_array($sent) ? $sent['fields'] ?? null : null;
            foreach (is_array($inGroup) ? $inGroup : [] as $field => $value) {
                if (is_array($value)) {
                    $fields[$this->text($form->getData('section')) . '/' . $group . '/' . $field] = $value;
                }
            }
        }

        return $fields;
    }

    /**
     * The value a setting has now in the scope of the form
     *
     * @param Config $form
     * @param string $path
     * @return string|null
     */
    private function current(Config $form, string $path): ?string
    {
        $store = $this->text($form->getData('store')) ?? '';
        $website = $this->text($form->getData('website')) ?? '';
        if ($store !== '') {
            return $this->text($this->settings->getValue($path, ScopeInterface::SCOPE_STORES, $store));
        }

        return $website === ''
            ? $this->text($this->settings->getValue($path))
            : $this->text($this->settings->getValue($path, ScopeInterface::SCOPE_WEBSITES, $website));
    }

    /**
     * The value a setting gets when the scope of the form has none of its own
     *
     * @param Config $form
     * @param string $path
     * @return string|null
     */
    private function inherited(Config $form, string $path): ?string
    {
        $store = $this->text($form->getData('store')) ?? '';
        if ($store !== '') {
            $website = (int) $this->stores->getStore($store)->getWebsiteId();

            return $this->text($this->settings->getValue($path, ScopeInterface::SCOPE_WEBSITES, $website));
        }

        return ($this->text($form->getData('website')) ?? '') === ''
            ? $this->shipped($path)
            : $this->text($this->settings->getValue($path));
    }

    /**
     * The default the modules ship
     *
     * @param string $path
     * @return string|null
     */
    private function shipped(string $path): ?string
    {
        $found = $this->shipped->getData(ScopeConfigInterface::SCOPE_TYPE_DEFAULT);
        foreach (explode('/', $path) as $step) {
            $found = is_array($found) ? $found[$step] ?? null : null;
        }

        return $this->text($found);
    }

    /**
     * A value as a text
     *
     * @param mixed $value
     * @return string|null
     */
    private function text(mixed $value): ?string
    {
        return is_scalar($value) ? (string) $value : null;
    }
}
