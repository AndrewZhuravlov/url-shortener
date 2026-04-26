import { createMock, DeepMocked } from '@golevelup/ts-vitest';
import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PostgresErrorCode } from '../common/enums/postgres-error-code.enum';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';

describe('UsersService', () => {
	let service: UsersService;
	let repository: DeepMocked<Repository<User>>;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				UsersService,
				{
					provide: getRepositoryToken(User),
					useValue: createMock<Repository<User>>(),
				},
			],
		}).compile();

		service = module.get<UsersService>(UsersService);
		repository = module.get(getRepositoryToken(User));
	});

	describe('create', () => {
		const email = 'test@example.com';
		const passwordHash = 'hashed_password';

		it('should successfully create a user', async () => {
			const userInstance = { email, password: passwordHash } as User;
			const savedUser = { ...userInstance, id: 'uuid-123' } as User;

			repository.create.mockReturnValue(userInstance);
			repository.save.mockResolvedValue(savedUser);

			const result = await service.create(email, passwordHash);

			expect(repository.create).toHaveBeenCalledWith({
				email,
				password: passwordHash,
			});
			expect(repository.save).toHaveBeenCalledWith(userInstance);
			expect(result).toEqual(savedUser);
		});

		it('should throw ConflictException when unique constraint fails', async () => {
			const dbError = { code: PostgresErrorCode.UniqueViolation };
			repository.save.mockRejectedValue(dbError);

			await expect(service.create(email, passwordHash)).rejects.toThrow(ConflictException);

			expect(repository.save).toHaveBeenCalled();
		});
	});
});
