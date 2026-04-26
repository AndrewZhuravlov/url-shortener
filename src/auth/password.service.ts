import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { compare, hash } from 'bcrypt';

@Injectable()
export class PasswordService {
	private readonly saltRounds: number;

	constructor(private readonly configService: ConfigService) {
		this.saltRounds = this.configService.getOrThrow<number>('security.BCRYPT_ROUNDS');
	}

	hash(plainPassword: string) {
		return hash(plainPassword, this.saltRounds);
	}

	compare(plainPassword: string, passwordHash: string) {
		return compare(plainPassword, passwordHash);
	}
}
