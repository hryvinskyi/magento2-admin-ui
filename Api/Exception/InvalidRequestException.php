<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Api\Exception;

/**
 * A request does not have the shape its endpoint takes: a member is missing, unknown or of the wrong kind
 *
 * A page of the module never sends such a request, so the browser learns the member's name and no sentence for a
 * person; the message here is for a developer.
 *
 * @api
 */
class InvalidRequestException extends \InvalidArgumentException
{
    /**
     * What is named when the body as a whole is no JSON object
     */
    public const BODY = 'body';

    /**
     * @param string $member The member's name; one inside another is written with a dot: `focus.x`, `items.1.title`
     * @param string $message What is wrong with it, for a developer
     */
    public function __construct(
        private readonly string $member,
        string $message
    ) {
        parent::__construct(sprintf('%s: %s', $member, $message));
    }

    /**
     * Get the name of the member that is wrong
     *
     * @return string
     */
    public function getMember(): string
    {
        return $this->member;
    }
}
