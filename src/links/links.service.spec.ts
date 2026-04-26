import { createMock, type DeepMocked } from '@golevelup/ts-vitest';
import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { getLoggerToken, PinoLogger } from 'nestjs-pino';
import { Repository } from 'typeorm';
import { PostgresErrorCode } from '../common/enums/postgres-error-code.enum';
import { Link } from './entities/link.entity';
import { LinksService } from './links.service';

describe('LinksService', () => {
	let service: LinksService;
	let repository: DeepMocked<Repository<Link>>;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				LinksService,
				{
					provide: getRepositoryToken(Link),
					useValue: createMock<Repository<Link>>(),
				},
				{
					provide: ConfigService,
					useValue: {
						getOrThrow: vi.fn((key: string) => {
							if (key === 'links.CODE_ALPHABET') {
								return '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
							}
							if (key === 'links.CODE_LENGTH') {
								return 7;
							}
							if (key === 'links.MAX_CODE_ATTEMPTS') {
								return 5;
							}
							throw new Error(`Unexpected config key: ${key}`);
						}),
					},
				},
				{
					provide: getLoggerToken(LinksService.name),
					useValue: createMock<PinoLogger>(),
				},
			],
		}).compile();

		service = module.get<LinksService>(LinksService);
		repository = module.get(getRepositoryToken(Link));
	});

	it('creates a link for user with generated code', async () => {
		const dto = {
			originalUrl: 'https://example.com',
		};
		const userId = 'user-1';
		const now = new Date('2026-01-01T00:00:00.000Z');
		const linkInstance = {
			code: 'Ab3xP9q',
			originalUrl: dto.originalUrl,
			userId,
		} as Link;
		const savedLink = {
			...linkInstance,
			createdAt: now,
			updatedAt: now,
			id: 'link-1',
		} as Link;

		repository.create.mockReturnValue(linkInstance);
		repository.save.mockResolvedValue(savedLink);

		const result = await service.create(dto, userId);

		expect(repository.create).toHaveBeenCalledWith({
			code: expect.any(String),
			originalUrl: dto.originalUrl,
			userId,
		});
		expect(repository.save).toHaveBeenCalledWith(linkInstance);
		expect(result).toEqual(savedLink);
	});

	it('retries when short code collision happens and then succeeds', async () => {
		const dto = {
			originalUrl: 'https://example.com',
		};
		const userId = 'user-1';
		const collisionError = { code: PostgresErrorCode.UniqueViolation };
		const savedLink = {
			id: 'link-1',
			code: 'Ab3xP9q',
			originalUrl: dto.originalUrl,
			userId,
		} as Link;

		repository.create.mockReturnValue({
			originalUrl: dto.originalUrl,
			userId,
		} as Link);
		repository.save.mockRejectedValueOnce(collisionError).mockResolvedValueOnce(savedLink);

		const result = await service.create(dto, userId);

		expect(repository.save).toHaveBeenCalledTimes(2);
		expect(result).toEqual(savedLink);
	});

	it('throws ServiceUnavailableException when all retries collide', async () => {
		const dto = {
			originalUrl: 'https://example.com',
		};
		const userId = 'user-1';
		const collisionError = { code: PostgresErrorCode.UniqueViolation };

		repository.create.mockReturnValue({
			originalUrl: dto.originalUrl,
			userId,
		} as Link);
		repository.save.mockRejectedValue(collisionError);

		await expect(service.create(dto, userId)).rejects.toThrow(ServiceUnavailableException);
		expect(repository.save).toHaveBeenCalledTimes(5);
	});
});
