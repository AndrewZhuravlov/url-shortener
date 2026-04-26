import {
	Column,
	CreateDateColumn,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('links')
export class Link {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ unique: true, length: 7 })
	code: string;

	@Column({ name: 'original_url', type: 'text' })
	originalUrl: string;

	@Column({ name: 'user_id' })
	userId: string;

	@ManyToOne(
		() => User,
		(user) => user.links,
		{
			onDelete: 'CASCADE',
		},
	)
	@JoinColumn({ name: 'user_id' })
	user: User;

	@CreateDateColumn({ name: 'created_at' })
	createdAt: Date;

	@UpdateDateColumn({ name: 'updated_at' })
	updatedAt: Date;
}
