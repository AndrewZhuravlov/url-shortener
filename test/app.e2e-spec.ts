import request from 'supertest';
import { setupE2EApp } from './helpers/setup-e2e-app';

describe('App baseline (e2e)', () => {
	const { getApp } = setupE2EApp();

	it('/ (GET)', () => {
		const app = getApp();
		return request(app.getHttpServer()).get('/').expect(200).expect({ status: 'ok' });
	});
});
