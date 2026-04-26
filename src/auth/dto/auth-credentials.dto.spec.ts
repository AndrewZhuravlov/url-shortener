import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AuthCredentialsDto } from './auth-credentials.dto';

describe('AuthCredentialsDto', () => {
	it('passes validation for valid payload', async () => {
		const dto = plainToInstance(AuthCredentialsDto, {
			email: 'john@example.com',
			password: 'StrongPassw0rd!',
		});

		const errors = await validate(dto);

		expect(errors).toHaveLength(0);
	});

	it('fails validation for weak password', async () => {
		const dto = plainToInstance(AuthCredentialsDto, {
			email: 'john@example.com',
			password: 'weakpass',
		});

		const errors = await validate(dto);

		expect(errors).toHaveLength(1);
		expect(errors[0].property).toBe('password');
		expect(errors[0].constraints).toEqual(
			expect.objectContaining({
				isStrongPassword:
					'Password must be at least 12 chars and include uppercase, lowercase, number, and symbol',
			}),
		);
	});
});
