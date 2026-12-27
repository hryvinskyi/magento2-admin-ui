<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Model\Endpoint;

use Hryvinskyi\AdminUi\Api\Endpoint\MembersInterface;
use Hryvinskyi\AdminUi\Api\Exception\InvalidRequestException;

/**
 * Makes the members of a request out of what was sent
 *
 * What a browser sent is handed over here and never through a generated factory: the object manager reads an array
 * argument with the key `instance` or `argument` as wiring of its own.
 */
interface MembersSourceInterface
{
    /**
     * The members of a decoded JSON object
     *
     * @param array<array-key,mixed> $values
     * @param string $known The names the object may have
     * @return MembersInterface
     * @throws InvalidRequestException for a name that is not known
     */
    public function fromJson(array $values, string ...$known): MembersInterface;

    /**
     * The members of an address or a form, which are all texts
     *
     * @param array<array-key,mixed> $values
     * @return MembersInterface
     */
    public function fromTexts(array $values): MembersInterface;
}
