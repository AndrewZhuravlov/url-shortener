import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';

let pgContainer: StartedPostgreSqlContainer;

export async function setup(): Promise<void> {
	pgContainer = await new PostgreSqlContainer('postgres:16-alpine')
		.withDatabase('test_db')
		.withUsername('test')
		.withPassword('test')
		.start();

	process.env.DATABASE_URL =
		`postgresql://${pgContainer.getUsername()}:${pgContainer.getPassword()}` +
		`@${pgContainer.getHost()}:${pgContainer.getMappedPort(5432)}/${pgContainer.getDatabase()}`;
}

export async function teardown(): Promise<void> {
	await pgContainer?.stop();
}
