import { Injectable } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { UsersService } from '../users/users.service';
import type { AuthCredentialsDto } from './dto/auth-credentials.dto';
import { PasswordService } from './password.service';

@Injectable()
export class AuthService {
	constructor(
		private readonly usersService: UsersService,
		private readonly passwordService: PasswordService,
		@InjectPinoLogger(AuthService.name)
		private readonly logger: PinoLogger,
	) {}

	async register(registerDto: AuthCredentialsDto) {
		this.logger.debug(
			{
				emailDomain: registerDto.email.split('@')[1] ?? 'unknown',
			},
			'User registration started',
		);

		const passwordHash = await this.passwordService.hash(registerDto.password);
		const user = await this.usersService.create(registerDto.email, passwordHash);

		this.logger.info({ userId: user.id }, 'User registration completed');

		return {
			id: user.id,
			email: user.email,
			createdAt: user.createdAt,
		};
	}
}
