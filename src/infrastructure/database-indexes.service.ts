import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class DatabaseIndexesService implements OnApplicationBootstrap {
	constructor(private readonly dataSource: DataSource) {}

	async onApplicationBootstrap() {
		await this.dataSource.query('CREATE EXTENSION IF NOT EXISTS pg_trgm;');
		await this.dataSource.query('DROP INDEX IF EXISTS idx_links_user_code;');

		await this.dataSource.query(
			'CREATE INDEX IF NOT EXISTS idx_links_code_trgm ON links USING GIN (code gin_trgm_ops);',
		);
		await this.dataSource.query(
			'CREATE INDEX IF NOT EXISTS idx_links_original_url_trgm ON links USING GIN (original_url gin_trgm_ops);',
		);
	}
}
