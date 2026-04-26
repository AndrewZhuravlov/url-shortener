import { plainToInstance, Type } from 'class-transformer';
import {
	IsEnum,
	IsIn,
	IsInt,
	IsNotEmpty,
	IsNumber,
	IsPositive,
	IsString,
	IsUrl,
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

	@IsString()
	@IsNotEmpty()
	JWT_EXPIRES_IN: string;

	@IsString()
	@IsIn(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
	LOG_LEVEL: string;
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

	@IsUrl({
		require_protocol: true,
		require_tld: false,
	})
	BASE_URL: string;
}

class SecurityConfig {
	@IsInt()
	@Min(4)
	@Max(16)
	BCRYPT_ROUNDS: number;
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

	@ValidateNested()
	@Type(() => SecurityConfig)
	security: SecurityConfig;
}

export function validate(rawConfig: Record<string, unknown>) {
	const config = {
		app: {
			NODE_ENV: rawConfig.NODE_ENV,
			PORT: rawConfig.PORT,
			JWT_SECRET: rawConfig.JWT_SECRET,
			JWT_EXPIRES_IN: rawConfig.JWT_EXPIRES_IN,
			LOG_LEVEL: rawConfig.LOG_LEVEL,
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
			BASE_URL: rawConfig.LINK_BASE_URL,
		},
		security: {
			BCRYPT_ROUNDS: rawConfig.BCRYPT_ROUNDS,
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
