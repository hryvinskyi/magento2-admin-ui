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
 * The members of one object of a request; the shared instance is empty and makes the filled ones
 */
class Members implements MembersInterface, MembersSourceInterface
{
    /**
     * @var array<array-key,mixed>
     */
    private array $values = [];

    /**
     * The names around this object, each followed by a dot
     *
     * @var string
     */
    private string $around = '';

    /**
     * Whether numbers and flags are written as texts
     *
     * @var bool
     */
    private bool $areTexts = false;

    /**
     * @inheritDoc
     */
    public function fromJson(array $values, string ...$known): MembersInterface
    {
        return $this->filled($values, '', $known);
    }

    /**
     * @inheritDoc
     */
    public function fromTexts(array $values): MembersInterface
    {
        $members = clone $this;
        $members->values = $values;
        $members->areTexts = true;

        return $members;
    }

    /**
     * @inheritDoc
     */
    public function has(string $name): bool
    {
        return isset($this->values[$name]);
    }

    /**
     * @inheritDoc
     */
    public function text(string $name): string
    {
        $value = $this->value($name);

        return is_string($value) ? $value : $this->refuse($name, 'It is not a text.');
    }

    /**
     * @inheritDoc
     */
    public function number(string $name): int
    {
        return $this->asNumber($this->value($name)) ?? $this->refuse($name, 'It is not a whole number.');
    }

    /**
     * @inheritDoc
     */
    public function decimal(string $name): float
    {
        $value = $this->value($name);
        if ($this->areTexts) {
            $value = filter_var($value, FILTER_VALIDATE_FLOAT);
        }

        return is_int($value) || is_float($value) ? (float) $value : $this->refuse($name, 'It is not a number.');
    }

    /**
     * @inheritDoc
     */
    public function flag(string $name): bool
    {
        $value = $this->value($name);
        if ($this->areTexts) {
            $value = ['0' => false, '1' => true][is_string($value) ? $value : ''] ?? null;
        }

        return is_bool($value) ? $value : $this->refuse($name, 'It is neither true nor false.');
    }

    /**
     * @inheritDoc
     */
    public function texts(string $name): array
    {
        $texts = [];
        foreach ($this->listed($name) as $position => $value) {
            $texts[] = is_string($value) ? $value : $this->refuse($name . '.' . $position, 'It is not a text.');
        }

        return $texts;
    }

    /**
     * @inheritDoc
     */
    public function numbers(string $name): array
    {
        $numbers = [];
        foreach ($this->listed($name) as $position => $value) {
            $numbers[] = $this->asNumber($value)
                ?? $this->refuse($name . '.' . $position, 'It is not a whole number.');
        }

        return $numbers;
    }

    /**
     * @inheritDoc
     */
    public function object(string $name, string ...$known): MembersInterface
    {
        return $this->filled($this->map($name), $name, $known);
    }

    /**
     * @inheritDoc
     */
    public function objects(string $name, string ...$known): array
    {
        $objects = [];
        foreach ($this->listed($name) as $position => $value) {
            $inside = $name . '.' . $position;
            $objects[] = $this->filled($this->asObject($value, $inside), $inside, $known);
        }

        return $objects;
    }

    /**
     * @inheritDoc
     */
    public function map(string $name): array
    {
        return $this->asObject($this->value($name), $name);
    }

    /**
     * @inheritDoc
     */
    public function refuse(string $name, string $message = 'The value is not one the endpoint takes.'): never
    {
        throw new InvalidRequestException($this->around . $name, $message);
    }

    /**
     * The members of an object inside this one, or of the whole body
     *
     * @param array<array-key,mixed> $values
     * @param string $inside The object's name here, or an empty text for the body
     * @param array<string> $known
     * @return MembersInterface
     */
    private function filled(array $values, string $inside, array $known): MembersInterface
    {
        $members = clone $this;
        $members->values = $values;
        $members->around = $inside === '' ? '' : $this->around . $inside . '.';
        foreach (array_keys($values) as $name) {
            if (!in_array((string) $name, $known, true)) {
                $members->refuse((string) $name, 'The endpoint knows no such member.');
            }
        }

        return $members;
    }

    /**
     * A member of any kind but null
     *
     * @param string $name
     * @return mixed
     */
    private function value(string $name): mixed
    {
        return $this->values[$name] ?? $this->refuse($name, 'It is missing.');
    }

    /**
     * A member that is a list
     *
     * @param string $name
     * @return list<mixed>
     */
    private function listed(string $name): array
    {
        $value = $this->value($name);

        return is_array($value) && array_is_list($value) ? $value : $this->refuse($name, 'It is not a list.');
    }

    /**
     * A decoded object; an empty one and an empty list decode to the same
     *
     * @param mixed $value
     * @param string $name
     * @return array<array-key,mixed>
     */
    private function asObject(mixed $value, string $name): array
    {
        return is_array($value) && ($value === [] || !array_is_list($value))
            ? $value
            : $this->refuse($name, 'It is not an object.');
    }

    /**
     * A whole number, read from its digits where all values are texts
     *
     * @param mixed $value
     * @return int|null null for what is no whole number
     */
    private function asNumber(mixed $value): ?int
    {
        if ($this->areTexts) {
            $value = filter_var($value, FILTER_VALIDATE_INT);
        }

        return is_int($value) ? $value : null;
    }
}
