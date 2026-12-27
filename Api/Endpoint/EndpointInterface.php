<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Api\Endpoint;

use Magento\Framework\Controller\ResultInterface;

/**
 * Runs the work of an admin endpoint and turns whatever comes of it into the JSON the kit's clients read
 *
 * - the work returns: 200 and the data;
 * - it throws an exception a refusal is registered for: that refusal's status and body;
 * - it throws an InvalidRequestException: 400 and `{"error": "<member>"}`;
 * - it fails in any other way: 500 and `{"error": "error"}`, with the endpoint and the exception in the log.
 *
 * The request is read inside the work, so that a request of the wrong shape is answered too. How the request came is
 * of no matter here: a JSON body, form fields and an uploaded file are answered alike.
 *
 * The admin's session is written and let go before the work starts, because requests of one person wait for each
 * other's session. The work reads who is signed in, and stores nothing in the session.
 *
 * @api
 */
interface EndpointInterface
{
    /**
     * Do the work and answer
     *
     * @param string $endpoint The endpoint's name in the log, such as `gallery.rename`
     * @param callable():array<array-key,mixed> $work Reads the request, does the work and returns the data
     * @return ResultInterface
     */
    public function answer(string $endpoint, callable $work): ResultInterface;
}
