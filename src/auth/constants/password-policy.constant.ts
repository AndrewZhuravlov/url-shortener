import type { IsStrongPasswordOptions, ValidationOptions } from 'class-validator';

export const PASSWORD_POLICY: IsStrongPasswordOptions = {
	minLength: 12,
	minLowercase: 1,
	minUppercase: 1,
	minNumbers: 1,
	minSymbols: 1,
};

export const PASSWORD_POLICY_VALIDATION: ValidationOptions = {
	message:
		'Password must be at least 12 chars and include uppercase, lowercase, number, and symbol',
};
