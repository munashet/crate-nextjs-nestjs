import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import type { Condition, Genre, Palette, Pattern } from './record.options.js'

@Entity('records')
export class VinylRecord {
  @PrimaryGeneratedColumn('uuid') id: string
  @Column('varchar') title: string
  @Column('varchar') artist: string
  @Column('smallint') year: number
  @Column('varchar') genre: Genre
  @Column('varchar') condition: Condition
  @Column('smallint') rating: number
  @Column('varchar') notes: string
  @Column('varchar') pattern: Pattern
  @Column('varchar') palette: Palette
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date
  // Deleting only hides a record, so it can be restored.
  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', select: false })
  deletedAt?: Date | null
}
