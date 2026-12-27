<?php
/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

declare(strict_types=1);

namespace Hryvinskyi\AdminUi\Test\Unit\Model\Endpoint;

use Hryvinskyi\AdminUi\Api\Endpoint\MembersInterface;
use Hryvinskyi\AdminUi\Api\Exception\InvalidRequestException;
use Hryvinskyi\AdminUi\Model\Endpoint\Members;
use Hryvinskyi\AdminUi\Model\Endpoint\RequestReader;
use Laminas\Stdlib\Parameters;
use Magento\Framework\App\RequestContentInterface;
use Magento\Framework\App\RequestInterface;
use Magento\Framework\HTTP\PhpEnvironment\Request;
use Magento\Framework\Serialize\Serializer\Json;
use Magento\Framework\Stdlib\Cookie\CookieReaderInterface;
use Magento\Framework\Stdlib\StringUtils;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * A request is taken as it is or refused by the name of what is wrong in it; nothing is guessed, turned into another
 * kind or passed over in silence
 */
class RequestReaderTest extends TestCase
{
    public function testAJsonBodyIsReadMemberByMember(): void
    {
        $body = $this->body(
            [
                'name' => 'Spring', 'version' => 3, 'on' => false, 'ratio' => 1, 'note' => null,
                'tags' => ['a', 'b'], 'stores' => [1, 2], 'focus' => ['x' => 0.25],
                'items' => [['id' => 7], ['id' => 9]], 'settings' => ['speed' => 'slow', 'gap' => 8],
            ],
            'name',
            'version',
            'on',
            'ratio',
            'note',
            'tags',
            'stores',
            'focus',
            'items',
            'settings',
            'until'
        );

        self::assertSame(
            [
                'Spring', 3, false, 1.0, [true, false, false], ['a', 'b'], [1, 2], 0.25, [7, 9],
                ['speed' => 'slow', 'gap' => 8],
            ],
            [
                $body->text('name'),
                $body->number('version'),
                $body->flag('on'),
                $body->decimal('ratio'),
                [$body->has('name'), $body->has('note'), $body->has('until')],
                $body->texts('tags'),
                $body->numbers('stores'),
                $body->object('focus', 'x')->decimal('x'),
                array_map(
                    static fn (MembersInterface $item): int => $item->number('id'),
                    $body->objects('items', 'id')
                ),
                $body->map('settings'),
            ]
        );
    }

    /**
     * @return array<string,array{array<string,mixed>,callable(MembersInterface): mixed,string}>
     */
    public static function wrongMembers(): array
    {
        return [
            'one that nobody reads' => [['title' => 'A', 'tilte' => 'B'], static fn () => null, 'tilte'],
            'one that is missing' => [[], static fn (MembersInterface $body) => $body->text('title'), 'title'],
            'a number for a text' => [
                ['title' => 5],
                static fn (MembersInterface $body) => $body->text('title'),
                'title',
            ],
            'a text for a number' => [
                ['title' => '5'],
                static fn (MembersInterface $body) => $body->number('title'),
                'title',
            ],
            'a text for a decimal' => [
                ['title' => '0.5'],
                static fn (MembersInterface $body) => $body->decimal('title'),
                'title',
            ],
            'a number for a flag' => [
                ['title' => 1],
                static fn (MembersInterface $body) => $body->flag('title'),
                'title',
            ],
            'an object for a list' => [
                ['title' => ['a' => 'b']],
                static fn (MembersInterface $body) => $body->texts('title'),
                'title',
            ],
            'a number in a list of texts' => [
                ['title' => ['a', 5]],
                static fn (MembersInterface $body) => $body->texts('title'),
                'title.1',
            ],
            'a list for an object' => [
                ['title' => ['a']],
                static fn (MembersInterface $body) => $body->map('title'),
                'title',
            ],
            'one that nobody reads, inside an object' => [
                ['title' => ['z' => 1]],
                static fn (MembersInterface $body) => $body->object('title', 'x'),
                'title.z',
            ],
            'one that is missing, inside a list of objects' => [
                ['title' => [['x' => 1], []]],
                static fn (MembersInterface $body) => $body->objects('title', 'x')[1]->number('x'),
                'title.1.x',
            ],
            'a text in a list of objects' => [
                ['title' => ['x']],
                static fn (MembersInterface $body) => $body->objects('title', 'x'),
                'title.0',
            ],
            'one that the endpoint itself finds wrong' => [
                ['title' => ['x' => 'sideways']],
                static fn (MembersInterface $body) => $body->object('title', 'x')->refuse('x'),
                'title.x',
            ],
        ];
    }

    /**
     * @param array<string,mixed> $body
     * @param callable(MembersInterface): mixed $read
     * @param string $member
     */
    #[DataProvider('wrongMembers')]
    public function testAWrongMemberIsRefusedByItsName(array $body, callable $read, string $member): void
    {
        self::assertSame($member, $this->refusedBy(fn () => $read($this->body($body, 'title'))));
    }

    /**
     * @return array<string,array{string}>
     */
    public static function bodiesThatAreNoObject(): array
    {
        return ['none' => [''], 'broken JSON' => ['{"title":'], 'a list' => ['["title"]'], 'a text' => ['"title"']];
    }

    #[DataProvider('bodiesThatAreNoObject')]
    public function testABodyThatIsNoJsonObjectIsRefusedAsTheBody(string $content): void
    {
        self::assertSame(
            InvalidRequestException::BODY,
            $this->refusedBy(fn () => $this->reader()->body($this->requestWith($content), 'title'))
        );
    }

    /**
     * An address and a form carry texts only, so a number and a flag are read from their text; what else stands there
     * is the admin's own
     */
    public function testParametersAreReadFromTheirText(): void
    {
        $request = $this->createStub(RequestInterface::class);
        $request->method('getParams')->willReturn([
            'folder' => 'wysiwyg/home', 'page' => '2', 'unused' => '1', 'ids' => ['4', '5'], 'isAjax' => 'true',
            'words' => '2x',
        ]);
        $params = $this->reader()->params($request);

        self::assertSame(
            ['wysiwyg/home', 2, true, [4, 5]],
            [$params->text('folder'), $params->number('page'), $params->flag('unused'), $params->numbers('ids')]
        );
        self::assertSame('words', $this->refusedBy(static fn () => $params->number('words')));
        self::assertSame('isAjax', $this->refusedBy(static fn () => $params->flag('isAjax')));
    }

    /**
     * What went wrong on its way is the library's to say, so a file that broke off is handed on with its error
     */
    public function testAnUploadedFileIsHandedOnAsItArrived(): void
    {
        $file = [
            'name' => 'a.jpg', 'type' => 'image/jpeg', 'tmp_name' => '', 'error' => UPLOAD_ERR_PARTIAL, 'size' => 0,
        ];

        self::assertSame($file, $this->reader()->file($this->upload(['image' => $file]), 'image'));
    }

    /**
     * @return array<string,array{array<string,mixed>}>
     */
    public static function uploadsWithoutTheFile(): array
    {
        $file = ['name' => 'a.jpg', 'type' => 'image/jpeg', 'tmp_name' => '/tmp/1', 'error' => 0, 'size' => 3];

        return [
            'nothing, as when the request was larger than the server takes' => [[]],
            'several files under the one name' => [['image' => [$file, $file]]],
        ];
    }

    /**
     * @param array<string,mixed> $files
     */
    #[DataProvider('uploadsWithoutTheFile')]
    public function testAnUploadWithoutTheOneFileIsRefusedByTheNameOfItsField(array $files): void
    {
        self::assertSame(
            'image',
            $this->refusedBy(fn () => $this->reader()->file($this->upload($files), 'image'))
        );
    }

    /**
     * The name the request was refused by
     *
     * @param callable(): mixed $read
     * @return string|null null when it was taken
     */
    private function refusedBy(callable $read): ?string
    {
        try {
            $read();
        } catch (InvalidRequestException $refused) {
            return $refused->getMember();
        }

        return null;
    }

    /**
     * @param array<string,mixed> $members what the browser sends
     * @param string ...$known
     * @return MembersInterface
     */
    private function body(array $members, string ...$known): MembersInterface
    {
        return $this->reader()->body(
            $this->requestWith(json_encode((object) $members, JSON_THROW_ON_ERROR)),
            ...$known
        );
    }

    private function reader(): RequestReader
    {
        return new RequestReader(new Json(), new Members());
    }

    private function requestWith(string $content): RequestInterface
    {
        $request = $this->createStub(RequestContentInterface::class);
        $request->method('getContent')->willReturn($content);

        return $request;
    }

    /**
     * @param array<string,mixed> $files
     * @return RequestInterface
     */
    private function upload(array $files): RequestInterface
    {
        $request = new class (
            $this->createStub(CookieReaderInterface::class),
            new StringUtils()
        ) extends Request implements RequestInterface {
        };
        $request->setFiles(new Parameters($files));

        return $request;
    }
}
