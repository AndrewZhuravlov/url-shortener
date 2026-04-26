import { Body, Controller, Get, Param, Post, Query, Redirect, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import type { CreateLinkDto } from './dto/create-link.dto';
import { LinkListItemDto } from './dto/link-list-item.dto';
import type { ListLinksQueryDto } from './dto/list-links.query.dto';
import type { Link } from './entities/link.entity';
import { LinksService } from './links.service';

@Controller('links')
export class LinksController {
	constructor(private readonly linksService: LinksService) {}

	@UseGuards(JwtAuthGuard)
	@Post()
	create(@Body() createLinkDto: CreateLinkDto, @CurrentUser() user: AuthenticatedUser) {
		return this.linksService.create(createLinkDto, user.user_id);
	}

	@UseGuards(JwtAuthGuard)
	@Get()
	findAll(@CurrentUser() user: AuthenticatedUser, @Query() query: ListLinksQueryDto) {
		return this.linksService
			.findAllByUserId(user.user_id, query.offset, query.limit, query.search)
			.then((links) => links.map((link) => this.toListItemDto(link)));
	}

	@Get(':code')
	@Redirect(undefined, 302)
	async redirectToOriginalUrl(@Param('code') code: string) {
		const link = await this.linksService.findByCode(code);

		return {
			url: link.originalUrl,
		};
	}

	private toListItemDto(link: Link): LinkListItemDto {
		return {
			id: link.id,
			code: link.code,
			originalUrl: link.originalUrl,
			createdAt: link.createdAt,
		};
	}
}
