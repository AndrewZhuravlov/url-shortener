import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';

let pgContainer: StartedPostgreSqlContainer;

export async function setup(): Promise<void> {
	pgContainer = await new PostgreSqlContainer('postgres:16-alpine')
		.withDatabase('test_db')
		.withUsername('test')
		.withPassword('test')
		.start();

	process.env.DB_HOST = pgContainer.getHost();
	process.env.DB_PORT = pgContainer.getMappedPort(5432).toString();
	process.env.DB_USERNAME = pgContainer.getUsername();
	process.env.DB_PASSWORD = pgContainer.getPassword();
	process.env.DB_DATABASE = pgContainer.getDatabase();

	process.env.NODE_ENV = 'test';
	process.env.PORT = '3000';
	process.env.JWT_SECRET = 'test_secret';
	process.env.JWT_EXPIRES_IN = '1h';
	process.env.LOG_LEVEL = 'silent';
	process.env.BCRYPT_ROUNDS = '12';
	process.env.LINK_CODE_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
	process.env.LINK_CODE_LENGTH = '7';
	process.env.LINK_CODE_MAX_ATTEMPTS = '5';
	process.env.LINK_BASE_URL = 'http://localhost:3000';
}

export async function teardown(): Promise<void> {
	await pgContainer?.stop();
}
