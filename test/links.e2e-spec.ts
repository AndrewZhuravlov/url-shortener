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

	it('returns only authenticated user links ordered by latest first', async () => {
		const app = getApp();
		const userA = {
			email: `links_list_a_${Date.now()}@example.com`,
			password: 'StrongPassw0rd!',
		};
		const userB = {
			email: `links_list_b_${Date.now()}@example.com`,
			password: 'StrongPassw0rd!',
		};

		await request(app.getHttpServer()).post('/auth/register').send(userA);
		await request(app.getHttpServer()).post('/auth/register').send(userB);

		const loginA = await request(app.getHttpServer()).post('/auth/login').send(userA);
		const loginB = await request(app.getHttpServer()).post('/auth/login').send(userB);
		const tokenA = loginA.body.access_token as string;
		const tokenB = loginB.body.access_token as string;

		await request(app.getHttpServer())
			.post('/links')
			.set('Authorization', `Bearer ${tokenA}`)
			.send({ originalUrl: 'https://example.com/a-first' })
			.expect(201);

		await request(app.getHttpServer())
			.post('/links')
			.set('Authorization', `Bearer ${tokenB}`)
			.send({ originalUrl: 'https://example.com/b-only' })
			.expect(201);

		await request(app.getHttpServer())
			.post('/links')
			.set('Authorization', `Bearer ${tokenA}`)
			.send({ originalUrl: 'https://example.com/a-second' })
			.expect(201);

		const response = await request(app.getHttpServer())
			.get('/links')
			.set('Authorization', `Bearer ${tokenA}`)
			.expect(200);

		expect(Array.isArray(response.body)).toBe(true);
		expect(response.body).toHaveLength(2);
		expect(response.body[0].originalUrl).toBe('https://example.com/a-second');
		expect(response.body[1].originalUrl).toBe('https://example.com/a-first');
		expect(response.body[0].userId).toBeUndefined();
		expect(response.body[0].updatedAt).toBeUndefined();
	});

	it('supports offset pagination in links list', async () => {
		const app = getApp();
		const user = {
			email: `links_page_${Date.now()}@example.com`,
			password: 'StrongPassw0rd!',
		};

		await request(app.getHttpServer()).post('/auth/register').send(user);
		const login = await request(app.getHttpServer()).post('/auth/login').send(user);
		const token = login.body.access_token as string;

		await request(app.getHttpServer())
			.post('/links')
			.set('Authorization', `Bearer ${token}`)
			.send({ originalUrl: 'https://example.com/p1' })
			.expect(201);
		await request(app.getHttpServer())
			.post('/links')
			.set('Authorization', `Bearer ${token}`)
			.send({ originalUrl: 'https://example.com/p2' })
			.expect(201);
		await request(app.getHttpServer())
			.post('/links')
			.set('Authorization', `Bearer ${token}`)
			.send({ originalUrl: 'https://example.com/p3' })
			.expect(201);

		const response = await request(app.getHttpServer())
			.get('/links?offset=1&limit=1')
			.set('Authorization', `Bearer ${token}`)
			.expect(200);

		expect(response.body).toHaveLength(1);
		expect(response.body[0].originalUrl).toBe('https://example.com/p2');
		expect(response.body[0].userId).toBeUndefined();
		expect(response.body[0].updatedAt).toBeUndefined();
	});

	it('redirects to original url by short code', async () => {
		const app = getApp();
		const user = {
			email: `links_redirect_${Date.now()}@example.com`,
			password: 'StrongPassw0rd!',
		};

		await request(app.getHttpServer()).post('/auth/register').send(user);
		const login = await request(app.getHttpServer()).post('/auth/login').send(user);
		const token = login.body.access_token as string;

		const created = await request(app.getHttpServer())
			.post('/links')
			.set('Authorization', `Bearer ${token}`)
			.send({ originalUrl: 'https://example.com/redirect-target' })
			.expect(201);

		const code = created.body.code as string;

		await request(app.getHttpServer())
			.get(`/links/${code}`)
			.expect(302)
			.expect('Location', 'https://example.com/redirect-target');
	});

	it('returns 404 for unknown short code', async () => {
		const app = getApp();

		await request(app.getHttpServer()).get('/links/unknown1').expect(404);
	});
});
