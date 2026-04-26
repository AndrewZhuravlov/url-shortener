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
});
