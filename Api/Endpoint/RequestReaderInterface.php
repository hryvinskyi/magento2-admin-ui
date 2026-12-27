<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Api\Endpoint;

use Hryvinskyi\AdminUi\Api\Exception\InvalidRequestException;
use Magento\Framework\App\RequestInterface;

/**
 * Reads what a page of the admin sends to an endpoint, strictly: what is not as the endpoint takes it is refused by
 * its name
 *
 * @api
 */
interface RequestReaderInterface
{
    /**
     * The form field the kit's upload client sends a file as
     */
    public const FILE = 'file';

    /**
     * Read a JSON body, which must be an object with no member but the named ones
     *
     * Whether a named member must be there is decided by the read of it: `has()` first makes it optional.
     *
     * @param RequestInterface $request
     * @param string $known The names of all members the endpoint reads
     * @return MembersInterface
     * @throws InvalidRequestException for a body that is no JSON object (InvalidRequestException::BODY) or an unknown
     *     member
     */
    public function body(RequestInterface $request, string ...$known): MembersInterface;

    /**
     * Read the parameters of the address and the fields of a form, which are all texts
     *
     * A number is read from its digits and a flag from `1` or `0`. A parameter nobody reads is passed over, since the
     * admin adds its own, such as `form_key` and `isAjax`.
     *
     * @param RequestInterface $request
     * @return MembersInterface
     */
    public function params(RequestInterface $request): MembersInterface;

    /**
     * Get the one file of a multipart request, as PHP describes it
     *
     * A file that broke off on its way is handed on with its `error`: what stores it has the sentence for that. When
     * the whole request was larger than the server takes, PHP hands over no file and no field at all, and the file is
     * refused as missing.
     *
     * @param RequestInterface $request
     * @param string $name The form field of the file
     * @return array{name: string, type: string, tmp_name: string, error: int, size: int}
     * @throws InvalidRequestException when the field is missing or holds several files
     */
    public function file(RequestInterface $request, string $name = self::FILE): array;
}
