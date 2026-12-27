<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Model\Settings;

use Hryvinskyi\AdminUi\Api\Settings\CorrectionInterface;

/**
 * A correction written down in `di.xml`: a module makes a virtual type of it for each of its rules
 */
class Correction implements CorrectionInterface
{
    /**
     * @param string $path `section/group/field` of `system.xml`
     * @param string $check
     * @param string $sentence In English, with a row in the module's dictionaries
     * @param array<string,int|string> $terms
     */
    public function __construct(
        private readonly string $path,
        private readonly string $check,
        private readonly string $sentence,
        private readonly array $terms = []
    ) {
    }

    /**
     * @inheritDoc
     */
    public function getPath(): string
    {
        return $this->path;
    }

    /**
     * @inheritDoc
     */
    public function getCheck(): string
    {
        return $this->check;
    }

    /**
     * @inheritDoc
     */
    public function getTerms(): array
    {
        return $this->terms;
    }

    /**
     * @inheritDoc
     */
    public function getSentence(): string
    {
        return $this->sentence;
    }
}
