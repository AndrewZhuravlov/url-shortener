import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class ListLinksQueryDto {
	@Type(() => Number)
	@IsInt()
	@Min(0)
	offset = 0;

	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(100)
	limit = 20;

	@IsOptional()
	@IsString()
	@MaxLength(255)
	search?: string;
}
