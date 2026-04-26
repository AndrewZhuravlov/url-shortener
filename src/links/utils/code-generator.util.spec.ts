import { generateShortCode } from './code-generator.util';

describe('generateShortCode', () => {
	const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
	const codeLength = 7;

	it('returns a 7-character code', () => {
		const code = generateShortCode(alphabet, codeLength);

		expect(code).toHaveLength(7);
	});

	it('returns only alphanumeric characters', () => {
		const code = generateShortCode(alphabet, codeLength);

		expect(code).toMatch(/^[a-zA-Z0-9]{7}$/);
	});
});
