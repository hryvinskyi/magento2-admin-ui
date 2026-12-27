<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Api\Endpoint;

/**
 * How one kind of refusal is answered
 *
 * Registered in the global `di.xml` as an item of the `refusals` argument of
 * `Hryvinskyi\AdminUi\Model\Endpoint\Endpoint`, under the name of the exception class (or interface) it answers. An
 * exception is answered by the nearest kind that is registered: its own class, then its parents from the nearest up,
 * then its interfaces.
 *
 * @api
 */
interface RefusalInterface
{
    /**
     * Get the HTTP status of the answer
     *
     * @param \Throwable $refused
     * @return int
     */
    public function getStatus(\Throwable $refused): int;

    /**
     * Get the body of the answer; a sentence for the person goes under `message`
     *
     * @param \Throwable $refused
     * @return array<string,mixed>
     */
    public function getBody(\Throwable $refused): array;
}
