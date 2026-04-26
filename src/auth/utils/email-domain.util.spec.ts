import { getEmailDomain } from './email-domain.util';

describe('getEmailDomain', () => {
	it('returns domain for valid email', () => {
		expect(getEmailDomain('john@example.com')).toBe('example.com');
	});

	it('returns unknown when email has no domain part', () => {
		expect(getEmailDomain('john')).toBe('unknown');
	});
});
