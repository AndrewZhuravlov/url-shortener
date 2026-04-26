import { createMock, type DeepMocked } from '@golevelup/ts-vitest';
import { Test, type TestingModule } from '@nestjs/testing';
import { getLoggerToken, PinoLogger } from 'nestjs-pino';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { PasswordService } from './password.service';

describe('AuthService', () => {
	let service: AuthService;
	let usersService: DeepMocked<UsersService>;
	let passwordService: DeepMocked<PasswordService>;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				AuthService,
				{
					provide: UsersService,
					useValue: createMock<UsersService>(),
				},
				{
					provide: PasswordService,
					useValue: createMock<PasswordService>(),
				},
				{
					provide: getLoggerToken(AuthService.name),
					useValue: createMock<PinoLogger>(),
				},
			],
		}).compile();

		service = module.get<AuthService>(AuthService);
		usersService = module.get(UsersService);
		passwordService = module.get(PasswordService);
	});

	describe('register', () => {
		it('hashes password, creates user, and returns safe response', async () => {
			const dto = {
				email: 'john@example.com',
				password: 'StrongPassw0rd!',
			};
			const now = new Date('2026-01-01T00:00:00.000Z');
			const hashed = 'hashed_password';

			passwordService.hash.mockResolvedValue(hashed);
			usersService.create.mockResolvedValue({
				id: 'user-id-1',
				email: dto.email,
				password: hashed,
				createdAt: now,
				updatedAt: now,
			} as never);

			const result = await service.register(dto);

			expect(passwordService.hash).toHaveBeenCalledWith(dto.password);
			expect(usersService.create).toHaveBeenCalledWith(dto.email, hashed);
			expect(result).toEqual({
				id: 'user-id-1',
				email: dto.email,
				createdAt: now,
			});
		});
	});
});
