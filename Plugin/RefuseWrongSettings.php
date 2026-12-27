<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Plugin;

use Hryvinskyi\AdminUi\Api\Settings\CorrectionPoolInterface;
use Hryvinskyi\AdminUi\Model\Settings\ValuesAfterSaveInterface;
use Magento\Config\Model\Config;
use Magento\Config\Model\Config\Structure\SearchInterface;
use Magento\Framework\Exception\ValidatorException;

/**
 * Refuses a form of Stores › Configuration with a value that breaks a correction, before anything of it is stored
 *
 * It stands in front of the whole save because a backend model is asked too late: the save removes the settings that
 * go back to inheriting before the first backend model can refuse, and those would stay removed.
 */
class RefuseWrongSettings
{
    /**
     * @param CorrectionPoolInterface $corrections
     * @param ValuesAfterSaveInterface $values
     * @param SearchInterface $structure
     */
    public function __construct(
        private readonly CorrectionPoolInterface $corrections,
        private readonly ValuesAfterSaveInterface $values,
        private readonly SearchInterface $structure
    ) {
    }

    /**
     * Check the values of the form; each wrong field has a line of its own, which the admin prints as a message each
     *
     * @param Config $subject
     * @return void
     * @throws ValidatorException
     */
    public function beforeSave(Config $subject): void
    {
        $refusals = $this->corrections->refusals(
            $this->values->getFields($subject),
            fn (string $path): ?string => $this->values->getValue($subject, $path)
        );
        if ($refusals !== []) {
            $lines = array_map($this->line(...), array_keys($refusals), $refusals);
            throw new ValidatorException(__('%1', implode("\n", $lines)));
        }
    }

    /**
     * Name the field of a sentence, since the message stands over the page, away from the field
     *
     * @param string $path
     * @param string $sentence
     * @return string The sentence alone when the field has no label
     */
    private function line(string $path, string $sentence): string
    {
        $label = (string) $this->structure->getElement($path)?->getLabel();

        return $label === '' ? $sentence : (string) __('%1: %2', $label, $sentence);
    }
}
