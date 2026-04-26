import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Environment } from './common/enums/environment.enum';
import { validate } from './env.validation';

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
		TypeOrmModule.forRootAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: (configService: ConfigService) => {
				const db = configService.get('db');

				return {
					type: 'postgres',
					host: db.HOST,
					port: db.PORT,
					username: db.USERNAME,
					password: db.PASSWORD,
					database: db.DATABASE,
					autoLoadEntities: true,
					synchronize: true,
				};
			},
		}),
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
