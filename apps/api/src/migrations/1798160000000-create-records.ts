import type { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateRecords1798160000000 implements MigrationInterface {
  name = 'CreateRecords1798160000000'

  async up(db: QueryRunner): Promise<void> {
    await db.query(`
      CREATE TABLE records (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        title varchar(80) NOT NULL,
        artist varchar(80) NOT NULL,
        year smallint NOT NULL CHECK (year BETWEEN 1900 AND 2100),
        genre varchar(20) NOT NULL,
        condition varchar(20) NOT NULL,
        rating smallint NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
        notes varchar(1000) NOT NULL DEFAULT '',
        pattern varchar(20) NOT NULL,
        palette varchar(20) NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        deleted_at timestamptz
      )
    `)
    await db.query('CREATE INDEX records_genre ON records (genre) WHERE deleted_at IS NULL')
  }

  async down(db: QueryRunner): Promise<void> {
    await db.query('DROP TABLE records')
  }
}
