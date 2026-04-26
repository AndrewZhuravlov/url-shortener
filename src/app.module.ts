import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { Environment } from './common/enums/environment.enum';
import { genRequestId } from './common/utils/request-id.util';
import { validate } from './env.validation';
import { DatabaseModule } from './infrastructure/database.module';
import { DatabaseIndexesService } from './infrastructure/database-indexes.service';
import { LinksModule } from './links/links.module';
import { UsersModule } from './users/users.module';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			validate,
		}),
		LoggerModule.forRootAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: (configService: ConfigService) => ({
				pinoHttp: {
					level: configService.getOrThrow<string>('app.LOG_LEVEL'),
					genReqId: genRequestId,
					redact: {
						paths: [
							'req.headers.authorization',
							'req.headers.cookie',
							'req.body.password',
							'password',
						],
						censor: '[Redacted]',
					},
					transport:
						configService.get('app.NODE_ENV') !== Environment.Production
							? {
									target: 'pino-pretty',
									options: {
										singleLine: true,
									},
								}
							: undefined,
				},
			}),
		}),
		DatabaseModule,
		UsersModule,
		LinksModule,
		AuthModule,
	],
	controllers: [AppController],
	providers: [DatabaseIndexesService],
})
export class AppModule {}
