import { IsEmail, IsString, IsStrongPassword } from 'class-validator';

export class RegisterDto {
	@IsEmail()
	email: string;

	@IsString()
	@IsStrongPassword(
		{
			minLength: 12,
			minLowercase: 1,
			minUppercase: 1,
			minNumbers: 1,
			minSymbols: 1,
		},
		{
			message:
				'Password must be at least 12 chars and include uppercase, lowercase, number, and symbol',
		},
	)
	password: string;
}
