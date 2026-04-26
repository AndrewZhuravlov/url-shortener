import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import type { CreateLinkDto } from './dto/create-link.dto';
import { LinksService } from './links.service';

@Controller('links')
export class LinksController {
	constructor(private readonly linksService: LinksService) {}

	@UseGuards(JwtAuthGuard)
	@Post()
	create(@Body() createLinkDto: CreateLinkDto, @CurrentUser() user: AuthenticatedUser) {
		return this.linksService.create(createLinkDto, user.user_id);
	}
}
