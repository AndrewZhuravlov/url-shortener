import { createMock, type DeepMocked } from '@golevelup/ts-vitest';
import { Test, type TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import type { AuthCredentialsDto } from './dto/auth-credentials.dto';

describe('AuthController', () => {
	let controller: AuthController;
	let authService: DeepMocked<AuthService>;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			controllers: [AuthController],
			providers: [
				{
					provide: AuthService,
					useValue: createMock<AuthService>(),
				},
			],
		}).compile();

		controller = module.get<AuthController>(AuthController);
		authService = module.get(AuthService);
	});

	describe('register', () => {
		it('delegates to authService.register', async () => {
			const dto: AuthCredentialsDto = {
				email: 'john@example.com',
				password: 'StrongPassw0rd!',
			};
			const expected = {
				id: 'user-id-1',
				email: dto.email,
				createdAt: new Date(),
			};

			authService.register.mockResolvedValue(expected as never);

			const result = await controller.register(dto);

			expect(authService.register).toHaveBeenCalledWith(dto);
			expect(result).toEqual(expected);
		});
	});

	describe('login', () => {
		it('delegates to authService.login', async () => {
			const dto: AuthCredentialsDto = {
				email: 'john@example.com',
				password: 'StrongPassw0rd!',
			};
			const expected = {
				access_token: 'jwt-token',
			};

			authService.login.mockResolvedValue(expected as never);

			const result = await controller.login(dto);

			expect(authService.login).toHaveBeenCalledWith(dto);
			expect(result).toEqual(expected);
		});
	});
});
