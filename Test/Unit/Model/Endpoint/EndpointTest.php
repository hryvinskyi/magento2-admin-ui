<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Test\Unit\Model\Endpoint;

use Hryvinskyi\AdminUi\Api\Endpoint\RefusalInterface;
use Hryvinskyi\AdminUi\Api\Exception\InvalidRequestException;
use Hryvinskyi\AdminUi\Model\Endpoint\Endpoint;
use Hryvinskyi\AdminUi\Model\Endpoint\SentenceRefusal;
use Hryvinskyi\AdminUi\Test\Unit\Fake\RecordingLogger;
use Hryvinskyi\AdminUi\Test\Unit\Fake\SampleRefusedException;
use Magento\Framework\Controller\Result\Json;
use Magento\Framework\Controller\Result\JsonFactory;
use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\HTTP\PhpEnvironment\Response;
use Magento\Framework\Serialize\Serializer\Json as Serializer;
use Magento\Framework\Session\SessionManagerInterface;
use Magento\Framework\Translate\InlineInterface;
use PHPUnit\Framework\TestCase;

/**
 * Whatever comes of an endpoint's work, the browser gets JSON it can act on: the data, the sentence of a refusal, the
 * name of the member that is wrong, or the bare word that something failed, whose detail only the log has
 */
class EndpointTest extends TestCase
{
    /**
     * @var RecordingLogger
     */
    private RecordingLogger $logger;

    protected function setUp(): void
    {
        $this->logger = new RecordingLogger();
    }

    public function testWorkThatSucceedsAnswersItsData(): void
    {
        self::assertSame(
            [200, ['name' => 'belt-coil-1.jpg', 'renamed' => true]],
            $this->answerTo(static fn (): array => ['name' => 'belt-coil-1.jpg', 'renamed' => true])
        );
        self::assertSame([], $this->logger->records);
    }

    /**
     * The person did nothing that a log has to tell of, and reads why in a whole sentence
     */
    public function testARefusalAnswersItsOwnStatusAndItsSentence(): void
    {
        $answer = $this->answerTo(
            static fn (): array => throw new SampleRefusedException(__('%1 is on two pages.', 'belt.jpg')),
            [SampleRefusedException::class => new SentenceRefusal(409, 'used')]
        );

        self::assertSame([409, ['refused' => 'used', 'message' => 'belt.jpg is on two pages.']], $answer);
        self::assertSame([], $this->logger->records);
    }

    /**
     * A module may answer a whole family of refusals at once and one of them in a way of its own
     */
    public function testARefusalIsAnsweredAsTheNearestKindThatIsRegistered(): void
    {
        $refusals = [
            LocalizedException::class => new SentenceRefusal(422, 'any'),
            SampleRefusedException::class => new SentenceRefusal(409, 'own'),
        ];
        $statusOf = fn (\Throwable $refused): int
            => $this->answerTo(static fn (): array => throw $refused, $refusals)[0];

        self::assertSame(
            ['the kind itself' => 409, 'a kind below it' => 409, 'another of the family' => 422],
            [
                'the kind itself' => $statusOf(new SampleRefusedException(__('No.'))),
                'a kind below it' => $statusOf(new class (__('No.')) extends SampleRefusedException {
                }),
                'another of the family' => $statusOf(new LocalizedException(__('No.'))),
            ]
        );
    }

    public function testARequestOfTheWrongShapeAnswersTheNameOfTheMember(): void
    {
        self::assertSame(
            [400, ['error' => 'focus.x']],
            $this->answerTo(static fn (): array => throw new InvalidRequestException('focus.x', 'It is missing.'))
        );
        self::assertSame([], $this->logger->records);
    }

    public function testAFailureAnswersNoDetailAndLeavesALineInTheLog(): void
    {
        $failure = new \RuntimeException('SQLSTATE[HY000] on db-7.internal');

        self::assertSame([500, ['error' => 'error']], $this->answerTo(static fn (): array => throw $failure));
        self::assertCount(1, $this->logger->records);
        self::assertSame('error', $this->logger->records[0]['level']);
        self::assertSame(['endpoint' => 'sample.save', 'exception' => $failure], $this->logger->records[0]['context']);
    }

    /**
     * A file of the shop may have a name that is no UTF-8, and JSON cannot hold it
     */
    public function testDataThatJsonCannotHoldIsAFailureToo(): void
    {
        self::assertSame(
            [500, ['error' => 'error']],
            $this->answerTo(static fn (): array => ['name' => "belt\xB1.jpg"])
        );
        self::assertCount(1, $this->logger->records);
    }

    /**
     * The sentence of a refusal often names such a file
     */
    public function testARefusalThatJsonCannotHoldIsAFailureToo(): void
    {
        self::assertSame(
            [500, ['error' => 'error']],
            $this->answerTo(
                static fn (): array => throw new SampleRefusedException(__('%1 is on two pages.', "belt\xB1.jpg")),
                [SampleRefusedException::class => new SentenceRefusal(409, 'used')]
            )
        );
        self::assertCount(1, $this->logger->records);
    }

    /**
     * Requests of one person wait for each other's session, so a slow upload would hold up the whole page
     */
    public function testTheSessionIsLetGoBeforeTheWorkStarts(): void
    {
        $order = [];
        $session = $this->createStub(SessionManagerInterface::class);
        $session->method('writeClose')->willReturnCallback(static function () use (&$order): void {
            $order[] = 'session let go';
        });

        $this->answerTo(static function () use (&$order): array {
            $order[] = 'work';

            return [];
        }, [], $session);

        self::assertSame(['session let go', 'work'], $order);
    }

    /**
     * Run the work as an endpoint and read what the browser gets
     *
     * @param callable(): array<string,mixed> $work
     * @param array<string,RefusalInterface> $refusals
     * @param SessionManagerInterface|null $session
     * @return array{int, mixed} the status and the body
     */
    private function answerTo(callable $work, array $refusals = [], ?SessionManagerInterface $session = null): array
    {
        $results = $this->createStub(JsonFactory::class);
        $results->method('create')->willReturnCallback(
            fn (): Json => new Json($this->createStub(InlineInterface::class), new Serializer())
        );
        $endpoint = new Endpoint(
            $results,
            $session ?? $this->createStub(SessionManagerInterface::class),
            $this->logger,
            $refusals
        );
        $response = new Response();
        $endpoint->answer('sample.save', $work)->renderResult($response);

        return [
            $response->getHttpResponseCode(),
            json_decode($response->getBody(), true, 8, JSON_THROW_ON_ERROR),
        ];
    }
}
