import { genRequestId } from './request-id.util';

describe('genRequestId', () => {
	it('returns existing x-request-id header when present', () => {
		const setHeader = vi.fn();
		const req = {
			headers: {
				'x-request-id': 'existing-request-id',
			},
		};

		const requestId = genRequestId(req, { setHeader });

		expect(requestId).toBe('existing-request-id');
		expect(setHeader).not.toHaveBeenCalled();
	});

	it('generates a request id and sets x-request-id header when missing', () => {
		const setHeader = vi.fn();
		const req = {
			headers: {},
		};

		const requestId = genRequestId(req, { setHeader });

		expect(requestId).toMatch(
			/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
		);
		expect(setHeader).toHaveBeenCalledWith('x-request-id', requestId);
	});
});
