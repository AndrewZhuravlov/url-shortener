import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import type { StringValue } from 'ms';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PasswordService } from './password.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
	imports: [
		UsersModule,
		PassportModule.register({
			defaultStrategy: 'jwt',
		}),
		JwtModule.registerAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: (configService: ConfigService) => {
				const jwtExpiresIn = configService.getOrThrow<string>('app.JWT_EXPIRES_IN') as StringValue;

				return {
					secret: configService.getOrThrow<string>('app.JWT_SECRET'),
					signOptions: {
						expiresIn: jwtExpiresIn,
					},
				};
			},
		}),
	],
	controllers: [AuthController],
	providers: [AuthService, PasswordService, JwtStrategy],
	exports: [AuthService, JwtModule, PassportModule],
})
export class AuthModule {}
