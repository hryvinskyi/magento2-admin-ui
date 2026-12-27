<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Model\Endpoint;

use Hryvinskyi\AdminUi\Api\Endpoint\RefusalInterface;
use Magento\Framework\Exception\LocalizedException;

/**
 * Answers a refusal with its own sentence: `{"refused": "<code>", "message": "<sentence>"}`
 *
 * A module makes a virtual type of it for each status and code it needs. The code tells the page's script what kind of
 * refusal it is; the sentence is the exception's, in the language of the admin. An exception that carries no sentence
 * for a person is answered with the code alone, so that its technical message stays on the server.
 */
class SentenceRefusal implements RefusalInterface
{
    /**
     * @param int $status The HTTP status, such as 409
     * @param string $code The kind of refusal, such as `used`
     */
    public function __construct(
        private readonly int $status,
        private readonly string $code
    ) {
    }

    /**
     * @inheritDoc
     */
    public function getStatus(\Throwable $refused): int
    {
        return $this->status;
    }

    /**
     * @inheritDoc
     */
    public function getBody(\Throwable $refused): array
    {
        $body = ['refused' => $this->code];
        if ($refused instanceof LocalizedException) {
            $body['message'] = __($refused->getRawMessage(), $refused->getParameters())->render();
        }

        return $body;
    }
}
