import { ConfigService } from '@nestjs/config';
import { Test, type TestingModule } from '@nestjs/testing';
import { PasswordService } from './password.service';

describe('PasswordService', () => {
	let service: PasswordService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				PasswordService,
				{
					provide: ConfigService,
					useValue: {
						getOrThrow: vi.fn((key: string) => {
							if (key === 'security.BCRYPT_ROUNDS') {
								return 12;
							}
							throw new Error(`Unexpected config key: ${key}`);
						}),
					},
				},
			],
		}).compile();

		service = module.get<PasswordService>(PasswordService);
	});

	describe('hash', () => {
		it('produces a hash different from the plain password', async () => {
			const plainPassword = 'StrongPassw0rd!';

			const hashed = await service.hash(plainPassword);

			expect(hashed).toBeTypeOf('string');
			expect(hashed).not.toBe(plainPassword);
			expect(hashed.length).toBeGreaterThan(20);
		});
	});

	describe('compare', () => {
		it('returns true for matching plain password and hash', async () => {
			const plainPassword = 'StrongPassw0rd!';
			const hashed = await service.hash(plainPassword);

			const matches = await service.compare(plainPassword, hashed);

			expect(matches).toBe(true);
		});

		it('returns false for non-matching plain password and hash', async () => {
			const plainPassword = 'StrongPassw0rd!';
			const hashed = await service.hash(plainPassword);

			const matches = await service.compare('WrongPassw0rd!', hashed);

			expect(matches).toBe(false);
		});
	});
});
