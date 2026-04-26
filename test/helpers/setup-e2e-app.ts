import type { INestApplication } from '@nestjs/common';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { createTestApp } from './create-test-app';
import { clearDatabase } from './db-cleanup';

export function setupE2EApp() {
	let app: INestApplication;

	beforeAll(async () => {
		app = await createTestApp();
	});

	afterEach(async () => {
		await clearDatabase(app);
	});

	afterAll(async () => {
		if (app) {
			await app.close();
		}
	});

	return {
		getApp() {
			return app;
		},
	};
}
