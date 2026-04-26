import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { UsersService } from '../users/users.service';
import type { AuthCredentialsDto } from './dto/auth-credentials.dto';
import type { JwtPayload } from './interfaces/jwt-payload.interface';
import { PasswordService } from './password.service';
import { getEmailDomain } from './utils/email-domain.util';

@Injectable()
export class AuthService {
	constructor(
		private readonly usersService: UsersService,
		private readonly jwtService: JwtService,
		private readonly passwordService: PasswordService,
		@InjectPinoLogger(AuthService.name)
		private readonly logger: PinoLogger,
	) {}

	async register(registerDto: AuthCredentialsDto) {
		this.logger.debug(
			{
				emailDomain: getEmailDomain(registerDto.email),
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

	async login(loginDto: AuthCredentialsDto) {
		this.logger.debug(
			{
				emailDomain: getEmailDomain(loginDto.email),
			},
			'User login started',
		);

		const user = await this.usersService.findByEmail(loginDto.email);

		if (!user) {
			this.logger.warn('User login failed: user not found');
			throw new UnauthorizedException('Invalid credentials');
		}

		const isPasswordValid = await this.passwordService.compare(loginDto.password, user.password);

		if (!isPasswordValid) {
			this.logger.warn({ userId: user.id }, 'User login failed: invalid password');
			throw new UnauthorizedException('Invalid credentials');
		}

		const payload: JwtPayload = {
			user_id: user.id,
		};

		const access_token = await this.jwtService.signAsync(payload);

		this.logger.info({ userId: user.id }, 'User login completed');

		return {
			access_token,
		};
	}
}
