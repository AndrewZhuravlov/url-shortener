import { Injectable } from '@nestjs/common';
import { compare, hash } from 'bcrypt';

@Injectable()
export class PasswordService {
	private static readonly SALT_ROUNDS = 12;

	hash(plainPassword: string) {
		return hash(plainPassword, PasswordService.SALT_ROUNDS);
	}

	compare(plainPassword: string, passwordHash: string) {
		return compare(plainPassword, passwordHash);
	}
}
