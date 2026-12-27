<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Model\Settings;

use Hryvinskyi\AdminUi\Api\Settings\CorrectionCheckInterface;
use Hryvinskyi\AdminUi\Api\Settings\CorrectionInterface;
use Hryvinskyi\AdminUi\Api\Settings\CorrectionPoolInterface;

/**
 * The corrections and the checks the modules registered in `di.xml`
 *
 * A correction with a check nobody registered stops the page: passed over, it would let every value through.
 */
class CorrectionPool implements CorrectionPoolInterface
{
    /**
     * @param array<string,CorrectionInterface> $corrections
     * @param array<string,CorrectionCheckInterface> $checks By the name the corrections use
     */
    public function __construct(
        private readonly array $corrections = [],
        private readonly array $checks = []
    ) {
    }

    /**
     * @inheritDoc
     */
    public function ofSection(string $section): array
    {
        $found = [];
        foreach ($this->corrections as $correction) {
            if (str_starts_with($correction->getPath(), $section . '/')) {
                $found[$correction->getPath()][] = $correction;
            }
        }

        return $found;
    }

    /**
     * @inheritDoc
     */
    public function refusals(array $paths, callable $valueOf): array
    {
        $refusals = [];
        foreach ($this->corrections as $correction) {
            $path = $correction->getPath();
            if (isset($refusals[$path]) || !in_array($path, $paths, true)) {
                continue;
            }
            $value = $valueOf($path);
            $fault = $value === null
                ? null
                : $this->check($correction)->fault($value, $correction->getTerms(), $valueOf);
            if ($fault !== null) {
                $refusals[$path] = __($correction->getSentence(), $fault)->render();
            }
        }

        return $refusals;
    }

    /**
     * The check a correction names
     *
     * @param CorrectionInterface $correction
     * @return CorrectionCheckInterface
     */
    private function check(CorrectionInterface $correction): CorrectionCheckInterface
    {
        return $this->checks[$correction->getCheck()] ?? throw new \InvalidArgumentException(sprintf(
            'The correction of "%s" names the check "%s", which is not registered.',
            $correction->getPath(),
            $correction->getCheck()
        ));
    }
}
