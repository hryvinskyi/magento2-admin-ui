<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Model\Endpoint;

use Hryvinskyi\AdminUi\Api\Endpoint\MembersInterface;
use Hryvinskyi\AdminUi\Api\Endpoint\RequestReaderInterface;
use Hryvinskyi\AdminUi\Api\Exception\InvalidRequestException;
use Magento\Framework\App\PlainTextRequestInterface;
use Magento\Framework\App\RequestInterface;
use Magento\Framework\HTTP\PhpEnvironment\Request;
use Magento\Framework\Serialize\SerializerInterface;

/**
 * Reads the JSON body, the parameters or the uploaded file of a request
 */
class RequestReader implements RequestReaderInterface
{
    /**
     * @param SerializerInterface $json
     * @param MembersSourceInterface $members
     */
    public function __construct(
        private readonly SerializerInterface $json,
        private readonly MembersSourceInterface $members
    ) {
    }

    /**
     * @inheritDoc
     */
    public function body(RequestInterface $request, string ...$known): MembersInterface
    {
        $content = $request instanceof PlainTextRequestInterface ? trim((string) $request->getContent()) : '';
        // An empty list and an empty object decode to the same, so the text itself says which one was sent
        $values = str_starts_with($content, '{') ? $this->decoded($content) : null;
        if (!is_array($values)) {
            throw new InvalidRequestException(InvalidRequestException::BODY, 'It is not a JSON object.');
        }

        return $this->members->fromJson($values, ...$known);
    }

    /**
     * @inheritDoc
     */
    public function params(RequestInterface $request): MembersInterface
    {
        return $this->members->fromTexts($request->getParams());
    }

    /**
     * @inheritDoc
     */
    public function file(RequestInterface $request, string $name = self::FILE): array
    {
        $file = $request instanceof Request ? $request->getFiles($name) : null;
        if (!is_array($file)
            || !is_string($file['name'] ?? null)
            || !is_string($file['type'] ?? null)
            || !is_string($file['tmp_name'] ?? null)
            || !is_int($file['error'] ?? null)
            || !is_int($file['size'] ?? null)
        ) {
            throw new InvalidRequestException($name, 'It is not one uploaded file.');
        }

        return [
            'name' => $file['name'],
            'type' => $file['type'],
            'tmp_name' => $file['tmp_name'],
            'error' => $file['error'],
            'size' => $file['size'],
        ];
    }

    /**
     * The value a JSON text stands for
     *
     * @param string $content
     * @return mixed null for a text that is no JSON
     */
    private function decoded(string $content): mixed
    {
        try {
            return $this->json->unserialize($content);
        } catch (\InvalidArgumentException) {
            return null;
        }
    }
}
