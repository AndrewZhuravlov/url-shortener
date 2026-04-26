import { plainToInstance, Type } from 'class-transformer';
import {
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsNumber,
	IsPositive,
	IsString,
	Matches,
	Max,
	Min,
	ValidateNested,
	validateSync,
} from 'class-validator';
import { Environment } from './common/enums/environment.enum';

class DatabaseConfig {
	@IsString()
	@IsNotEmpty()
	HOST: string;

	@IsNumber()
	@IsPositive()
	@Min(1)
	@Max(65535)
	PORT: number;

	@IsString()
	@IsNotEmpty()
	USERNAME: string;

	@IsString()
	@IsNotEmpty()
	PASSWORD: string;

	@IsString()
	@IsNotEmpty()
	DATABASE: string;
}

class AppConfig {
	@IsEnum(Environment)
	NODE_ENV: Environment;

	@IsNumber()
	@IsPositive()
	@Min(1)
	@Max(65535)
	PORT: number;

	@IsString()
	@IsNotEmpty()
	JWT_SECRET: string;
}

class LinksConfig {
	@IsString()
	@IsNotEmpty()
	@Matches(/^[0-9A-Za-z]+$/)
	CODE_ALPHABET: string;

	@IsInt()
	@Min(4)
	@Max(16)
	CODE_LENGTH: number;

	@IsInt()
	@Min(1)
	@Max(10)
	MAX_CODE_ATTEMPTS: number;
}

export class RootConfig {
	@ValidateNested()
	@Type(() => AppConfig)
	app: AppConfig;

	@ValidateNested()
	@Type(() => DatabaseConfig)
	db: DatabaseConfig;

	@ValidateNested()
	@Type(() => LinksConfig)
	links: LinksConfig;
}

export function validate(rawConfig: Record<string, unknown>) {
	const config = {
		app: {
			NODE_ENV: rawConfig.NODE_ENV,
			PORT: rawConfig.PORT,
			JWT_SECRET: rawConfig.JWT_SECRET,
		},
		db: {
			HOST: rawConfig.DB_HOST,
			PORT: rawConfig.DB_PORT,
			USERNAME: rawConfig.DB_USERNAME,
			PASSWORD: rawConfig.DB_PASSWORD,
			DATABASE: rawConfig.DB_DATABASE,
		},
		links: {
			CODE_ALPHABET: rawConfig.LINK_CODE_ALPHABET,
			CODE_LENGTH: rawConfig.LINK_CODE_LENGTH,
			MAX_CODE_ATTEMPTS: rawConfig.LINK_CODE_MAX_ATTEMPTS,
		},
	};

	const validatedConfig = plainToInstance(RootConfig, config, {
		enableImplicitConversion: true,
	});

	const errors = validateSync(validatedConfig, { skipMissingProperties: false });

	if (errors.length > 0) {
		throw new Error(errors.toString());
	}
	return validatedConfig;
}
