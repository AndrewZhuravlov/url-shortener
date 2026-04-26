import { IsEmail, IsString, IsStrongPassword } from 'class-validator';
import { PASSWORD_POLICY, PASSWORD_POLICY_VALIDATION } from '../constants/password-policy.constant';

export class AuthCredentialsDto {
	@IsEmail()
	email: string;

	@IsString()
	@IsStrongPassword(PASSWORD_POLICY, PASSWORD_POLICY_VALIDATION)
	password: string;
}
