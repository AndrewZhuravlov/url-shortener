import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PostgresErrorCode } from '../common/enums/postgres-error-code.enum';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
	constructor(
		@InjectRepository(User)
		private readonly userRepository: Repository<User>,
	) {}

	async findByEmail(email: string): Promise<User | null> {
		return this.userRepository.findOne({ where: { email } });
	}

	async create(email: string, passwordHash: string): Promise<User> {
		try {
			const user = this.userRepository.create({
				email,
				password: passwordHash,
			});

			return await this.userRepository.save(user);
			// biome-ignore lint/suspicious/noExplicitAny: <allow any for error handling>
		} catch (error: any) {
			if (error.code === PostgresErrorCode.UniqueViolation) {
				throw new ConflictException('User with this email already exists');
			}
			throw error;
		}
	}
}
