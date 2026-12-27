<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Test\Integration\Endpoint;

use Hryvinskyi\AdminUi\Api\Endpoint\EndpointInterface;
use Hryvinskyi\AdminUi\Api\Endpoint\RequestReaderInterface;
use Magento\Framework\App\Request\Http as HttpRequest;
use Magento\Framework\App\Response\Http as HttpResponse;
use Magento\TestFramework\Fixture\AppArea;
use Magento\TestFramework\Fixture\AppIsolation;
use Magento\TestFramework\Helper\Bootstrap;
use PHPUnit\Framework\TestCase;

/**
 * An endpoint built by the container reads the admin's real request and answers through its real response
 */
#[AppArea('adminhtml'), AppIsolation(true)]
class EndpointTest extends TestCase
{
    public function testARequestOfTheWrongShapeIsAnsweredWithTheNameOfTheMember(): void
    {
        $objectManager = Bootstrap::getObjectManager();
        $endpoint = $objectManager->get(EndpointInterface::class);
        self::assertInstanceOf(EndpointInterface::class, $endpoint);
        $reader = $objectManager->get(RequestReaderInterface::class);
        self::assertInstanceOf(RequestReaderInterface::class, $reader);
        $request = $objectManager->create(HttpRequest::class);
        self::assertInstanceOf(HttpRequest::class, $request);
        $request->setContent('{"title":"Spring","focus":{"x":"left"}}');
        $response = $objectManager->create(HttpResponse::class);
        self::assertInstanceOf(HttpResponse::class, $response);

        $endpoint->answer('sample.save', static fn (): array => [
            'x' => $reader->body($request, 'title', 'focus')->object('focus', 'x')->decimal('x'),
        ])->renderResult($response);

        self::assertSame(
            [400, '{"error":"focus.x"}'],
            [$response->getHttpResponseCode(), $response->getBody()]
        );
    }
}
