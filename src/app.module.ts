import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { validate } from './env.validation';
import { DatabaseModule } from './infrastructure/database.module';
import { AppLoggerModule } from './infrastructure/logger.module';
import { LinksModule } from './links/links.module';
import { UsersModule } from './users/users.module';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			validate,
		}),
		AppLoggerModule,
		DatabaseModule,
		UsersModule,
		LinksModule,
		AuthModule,
	],
	controllers: [AppController],
	providers: [],
})
export class AppModule {}
