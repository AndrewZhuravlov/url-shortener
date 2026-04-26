import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

export const DatabaseModule = TypeOrmModule.forRootAsync({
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
});
