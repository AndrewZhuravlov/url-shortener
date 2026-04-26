import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { ILike, Repository } from 'typeorm';
import { PostgresErrorCode } from '../common/enums/postgres-error-code.enum';
import type { CreateLinkDto } from './dto/create-link.dto';
import { Link } from './entities/link.entity';
import { generateShortCode } from './utils/code-generator.util';

@Injectable()
export class LinksService {
	private readonly codeAlphabet: string;
	private readonly codeLength: number;
	private readonly maxCodeAttempts: number;

	constructor(
		@InjectRepository(Link)
		private readonly linksRepository: Repository<Link>,
		private readonly configService: ConfigService,
		@InjectPinoLogger(LinksService.name)
		private readonly logger: PinoLogger,
	) {
		this.codeAlphabet = this.configService.getOrThrow<string>('links.CODE_ALPHABET');
		this.codeLength = this.configService.getOrThrow<number>('links.CODE_LENGTH');
		this.maxCodeAttempts = this.configService.getOrThrow<number>('links.MAX_CODE_ATTEMPTS');
	}

	async create(createLinkDto: CreateLinkDto, userId: string): Promise<Link> {
		for (let attempt = 0; attempt < this.maxCodeAttempts; attempt += 1) {
			const code = generateShortCode(this.codeAlphabet, this.codeLength);
			const link = this.linksRepository.create({
				code,
				originalUrl: createLinkDto.originalUrl,
				userId,
			});

			try {
				const savedLink = await this.linksRepository.save(link);
				this.logger.info(
					{
						userId,
						linkId: savedLink.id,
						code: savedLink.code,
					},
					'Short link created',
				);
				return savedLink;
				// biome-ignore lint/suspicious/noExplicitAny: Postgres error code inspection
			} catch (error: any) {
				if (error.code === PostgresErrorCode.UniqueViolation) {
					this.logger.warn(
						{
							userId,
							attempt: attempt + 1,
						},
						'Short code collision during link creation',
					);
					continue;
				}
				throw error;
			}
		}

		this.logger.error(
			{
				userId,
				maxAttempts: this.maxCodeAttempts,
			},
			'Exhausted short code generation attempts',
		);
		throw new ServiceUnavailableException('Failed to generate unique short code, please retry');
	}

	async findAllByUserId(userId: string, offset = 0, limit = 20, search?: string): Promise<Link[]> {
		const normalizedSearch = search?.trim();
		const where = normalizedSearch
			? [
					{ userId, code: ILike(`%${normalizedSearch}%`) },
					{ userId, originalUrl: ILike(`%${normalizedSearch}%`) },
				]
			: { userId };

		return this.linksRepository.find({
			where,
			order: { createdAt: 'DESC' },
			skip: offset,
			take: limit,
		});
	}

	async findByCode(code: string): Promise<Link> {
		const link = await this.linksRepository.findOne({
			where: { code },
		});

		if (!link) {
			throw new NotFoundException('Short link not found');
		}

		return link;
	}
}
