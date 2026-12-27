<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Model\Endpoint;

use Hryvinskyi\AdminUi\Api\Endpoint\EndpointInterface;
use Hryvinskyi\AdminUi\Api\Endpoint\RefusalInterface;
use Hryvinskyi\AdminUi\Api\Exception\InvalidRequestException;
use Magento\Framework\Controller\Result\Json;
use Magento\Framework\Controller\Result\JsonFactory;
use Magento\Framework\Controller\ResultInterface;
use Magento\Framework\Session\SessionManagerInterface;
use Psr\Log\LoggerInterface;

/**
 * Answers an endpoint's work in JSON, with the refusals the modules registered
 *
 * An answer that JSON cannot hold is a failure like any other: it is encoded where failures are caught. What failed is
 * told to the log alone.
 */
class Endpoint implements EndpointInterface
{
    private const OK = 200;
    private const MALFORMED = 400;
    private const FAILED = 500;

    /**
     * @param JsonFactory $results
     * @param SessionManagerInterface $session The admin's session, let go before the work starts
     * @param LoggerInterface $logger
     * @param array<string,RefusalInterface> $refusals How each kind of refusal is answered, by exception class
     */
    public function __construct(
        private readonly JsonFactory $results,
        private readonly SessionManagerInterface $session,
        private readonly LoggerInterface $logger,
        private readonly array $refusals = []
    ) {
    }

    /**
     * @inheritDoc
     */
    public function answer(string $endpoint, callable $work): ResultInterface
    {
        $this->session->writeClose();
        try {
            return $this->done($work);
        } catch (\Throwable $failure) {
            $this->logger->error('An admin endpoint failed.', ['endpoint' => $endpoint, 'exception' => $failure]);

            return $this->json(self::FAILED, ['error' => 'error']);
        }
    }

    /**
     * The answer of work that was done or refused
     *
     * @param callable():array<array-key,mixed> $work
     * @return Json
     * @throws \Throwable when the work failed, or when JSON cannot hold the answer
     */
    private function done(callable $work): Json
    {
        try {
            return $this->json(self::OK, $work());
        } catch (InvalidRequestException $malformed) {
            return $this->json(self::MALFORMED, ['error' => $malformed->getMember()]);
        } catch (\Throwable $stopped) {
            return $this->refused($stopped) ?? throw $stopped;
        }
    }

    /**
     * The answer of the nearest kind that is registered, or null for what nobody registered
     *
     * @param \Throwable $stopped
     * @return Json|null
     */
    private function refused(\Throwable $stopped): ?Json
    {
        $kinds = [
            $stopped::class,
            ...array_values(class_parents($stopped)),
            ...array_values(class_implements($stopped)),
        ];
        foreach ($kinds as $kind) {
            $refusal = $this->refusals[$kind] ?? null;
            if ($refusal !== null) {
                return $this->json($refusal->getStatus($stopped), $refusal->getBody($stopped));
            }
        }

        return null;
    }

    /**
     * An answer in JSON
     *
     * @param int $status
     * @param array<array-key,mixed> $data
     * @return Json
     */
    private function json(int $status, array $data): Json
    {
        $result = $this->results->create();
        $result->setHttpResponseCode($status);
        $result->setData($data);

        return $result;
    }
}
