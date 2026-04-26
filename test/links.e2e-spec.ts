import request from 'supertest';
import { setupE2EApp } from './helpers/setup-e2e-app';

describe('Links module (e2e)', () => {
	const { getApp } = setupE2EApp();

	it('returns 401 when creating link without token', async () => {
		const app = getApp();

		await request(app.getHttpServer())
			.post('/links')
			.send({
				originalUrl: 'https://example.com',
			})
			.expect(401);
	});

	it('creates link for authenticated user', async () => {
		const app = getApp();
		const email = `links_${Date.now()}@example.com`;
		const password = 'StrongPassw0rd!';

		await request(app.getHttpServer()).post('/auth/register').send({
			email,
			password,
		});

		const loginResponse = await request(app.getHttpServer()).post('/auth/login').send({
			email,
			password,
		});

		const token = loginResponse.body.access_token as string;

		const response = await request(app.getHttpServer())
			.post('/links')
			.set('Authorization', `Bearer ${token}`)
			.send({
				originalUrl: 'https://example.com/very/long/url',
			})
			.expect(201);

		expect(response.body).toEqual(
			expect.objectContaining({
				id: expect.any(String),
				code: expect.stringMatching(/^[a-zA-Z0-9]{7}$/),
				originalUrl: 'https://example.com/very/long/url',
				userId: expect.any(String),
				createdAt: expect.any(String),
			}),
		);
	});
});
