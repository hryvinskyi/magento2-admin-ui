<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Api\Endpoint;

use Hryvinskyi\AdminUi\Api\Exception\InvalidRequestException;

/**
 * The members of a request, each read as the kind it must have
 *
 * A member that is missing, null or of another kind is refused by its name, with the names of the objects and lists
 * around it: `focus.x`, `items.1.title`. Nothing is turned into another kind.
 *
 * @api
 */
interface MembersInterface
{
    /**
     * Whether the member is there and not null
     *
     * @param string $name
     * @return bool
     */
    public function has(string $name): bool;

    /**
     * Read a text, which may be empty
     *
     * @param string $name
     * @return string
     * @throws InvalidRequestException
     */
    public function text(string $name): string;

    /**
     * Read a whole number
     *
     * @param string $name
     * @return int
     * @throws InvalidRequestException
     */
    public function number(string $name): int;

    /**
     * Read a number, whole or not
     *
     * @param string $name
     * @return float
     * @throws InvalidRequestException
     */
    public function decimal(string $name): float;

    /**
     * Read true or false
     *
     * @param string $name
     * @return bool
     * @throws InvalidRequestException
     */
    public function flag(string $name): bool;

    /**
     * Read a list of texts
     *
     * @param string $name
     * @return list<string>
     * @throws InvalidRequestException
     */
    public function texts(string $name): array;

    /**
     * Read a list of whole numbers
     *
     * @param string $name
     * @return list<int>
     * @throws InvalidRequestException
     */
    public function numbers(string $name): array;

    /**
     * Read an object with no member but the named ones
     *
     * @param string $name
     * @param string $known
     * @return MembersInterface
     * @throws InvalidRequestException
     */
    public function object(string $name, string ...$known): MembersInterface;

    /**
     * Read a list of objects, each with no member but the named ones
     *
     * @param string $name
     * @param string $known
     * @return list<MembersInterface>
     * @throws InvalidRequestException
     */
    public function objects(string $name, string ...$known): array;

    /**
     * Read an object whose members somebody else knows, as it was sent
     *
     * @param string $name
     * @return array<array-key,mixed>
     * @throws InvalidRequestException
     */
    public function map(string $name): array;

    /**
     * Refuse the request for a member whose value the endpoint cannot take
     *
     * @param string $name
     * @param string $message What is wrong with it, for a developer
     * @return never
     * @throws InvalidRequestException
     */
    public function refuse(string $name, string $message = 'The value is not one the endpoint takes.'): never;
}
