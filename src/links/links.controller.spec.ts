import { createMock, type DeepMocked } from '@golevelup/ts-vitest';
import { Test, type TestingModule } from '@nestjs/testing';
import { LinksController } from './links.controller';
import { LinksService } from './links.service';

describe('LinksController', () => {
	let controller: LinksController;
	let linksService: DeepMocked<LinksService>;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			controllers: [LinksController],
			providers: [
				{
					provide: LinksService,
					useValue: createMock<LinksService>(),
				},
			],
		}).compile();

		controller = module.get<LinksController>(LinksController);
		linksService = module.get(LinksService);
	});

	it('delegates creation to linksService with current user id', async () => {
		const dto = { originalUrl: 'https://example.com' };
		const user = {
			user_id: 'user-1',
		};
		const expected = {
			id: 'link-1',
			code: 'Ab3xP9q',
			originalUrl: dto.originalUrl,
			userId: 'user-1',
		};

		linksService.create.mockResolvedValue(expected as never);

		const result = await controller.create(dto, user);

		expect(linksService.create).toHaveBeenCalledWith(dto, 'user-1');
		expect(result).toEqual(expected);
	});

	it('delegates links list retrieval to linksService with current user id', async () => {
		const user = {
			user_id: 'user-1',
		};
		const query = {
			offset: 10,
			limit: 5,
			search: 'example',
		};
		const serviceResult = [
			{
				id: 'link-2',
				code: 'Ab3xP9q',
				originalUrl: 'https://example.com/a',
				userId: 'user-1',
				createdAt: new Date('2026-01-01T00:00:00.000Z'),
				updatedAt: new Date('2026-01-01T00:00:00.000Z'),
			},
			{
				id: 'link-1',
				code: 'Zz8kLm1',
				originalUrl: 'https://example.com/b',
				userId: 'user-1',
				createdAt: new Date('2026-01-01T00:00:00.000Z'),
				updatedAt: new Date('2026-01-01T00:00:00.000Z'),
			},
		];
		const expected = serviceResult.map(({ id, code, originalUrl, createdAt }) => ({
			id,
			code,
			originalUrl,
			createdAt,
		}));

		linksService.findAllByUserId.mockResolvedValue(serviceResult as never);

		const result = await controller.findAll(user, query);

		expect(linksService.findAllByUserId).toHaveBeenCalledWith('user-1', 10, 5, 'example');
		expect(result).toEqual(expected);
	});

	it('returns redirect response object for public code lookup', async () => {
		linksService.findByCode.mockResolvedValue({
			id: 'link-1',
			code: 'Ab3xP9q',
			originalUrl: 'https://example.com/target',
			userId: 'user-1',
			createdAt: new Date('2026-01-01T00:00:00.000Z'),
			updatedAt: new Date('2026-01-01T00:00:00.000Z'),
		} as never);

		const result = await controller.redirectToOriginalUrl('Ab3xP9q');

		expect(linksService.findByCode).toHaveBeenCalledWith('Ab3xP9q');
		expect(result).toEqual({ url: 'https://example.com/target' });
	});
});
