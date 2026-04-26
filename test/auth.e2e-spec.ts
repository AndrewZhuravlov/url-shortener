import request from 'supertest';
import { setupE2EApp } from './helpers/setup-e2e-app';

describe('Auth module (e2e)', () => {
	const { getApp } = setupE2EApp();

	describe('/auth/register (POST)', () => {
		it('creates a new user and returns safe fields only', async () => {
			const app = getApp();
			const email = `user_${Date.now()}@example.com`;

			const response = await request(app.getHttpServer()).post('/auth/register').send({
				email,
				password: 'StrongPassw0rd!',
			});

			expect(response.status).toBe(201);
			expect(response.body).toEqual(
				expect.objectContaining({
					id: expect.any(String),
					email,
					createdAt: expect.any(String),
				}),
			);
			expect(response.body.password).toBeUndefined();
		});

		it('returns 409 when email already exists', async () => {
			const app = getApp();
			const email = `duplicate_${Date.now()}@example.com`;
			const payload = {
				email,
				password: 'StrongPassw0rd!',
			};

			await request(app.getHttpServer()).post('/auth/register').send(payload).expect(201);

			const response = await request(app.getHttpServer())
				.post('/auth/register')
				.send(payload)
				.expect(409);

			expect(response.body.message).toBe('User with this email already exists');
		});

		it('returns 400 for weak passwords', async () => {
			const app = getApp();
			const response = await request(app.getHttpServer())
				.post('/auth/register')
				.send({
					email: `weak_${Date.now()}@example.com`,
					password: 'weak',
				})
				.expect(400);

			expect(response.body.message).toContain(
				'Password must be at least 12 chars and include uppercase, lowercase, number, and symbol',
			);
		});
	});

	describe('/auth/login (POST)', () => {
		it('returns access token for valid credentials', async () => {
			const app = getApp();
			const email = `login_${Date.now()}@example.com`;
			const password = 'StrongPassw0rd!';

			await request(app.getHttpServer()).post('/auth/register').send({
				email,
				password,
			});

			const response = await request(app.getHttpServer())
				.post('/auth/login')
				.send({
					email,
					password,
				})
				.expect(201);

			expect(response.body).toEqual(
				expect.objectContaining({
					access_token: expect.any(String),
				}),
			);
		});

		it('returns 401 for invalid credentials', async () => {
			const app = getApp();
			const email = `invalid_${Date.now()}@example.com`;

			const response = await request(app.getHttpServer())
				.post('/auth/login')
				.send({
					email,
					password: 'WrongPassw0rd!',
				})
				.expect(401);

			expect(response.body.message).toBe('Invalid credentials');
		});
	});
});
