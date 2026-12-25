import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { CreateRecords1798160000000 } from './migrations/1798160000000-create-records.js'
import { VinylRecord } from './records/record.entity.js'
import { RecordsModule } from './records/records.module.js'

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'postgres' as const,
        url:
          process.env.DATABASE_URL ??
          `postgres://postgres:postgres@127.0.0.1:${process.env.DB_PORT ?? 54329}/postgres`,
        // The development database (PGlite) can only talk to one connection at a time.
        poolSize: process.env.DATABASE_URL ? 10 : 1,
        entities: [VinylRecord],
        migrations: [CreateRecords1798160000000],
        migrationsRun: true,
        synchronize: false,
      }),
    }),
    RecordsModule,
  ],
})
export class AppModule {}
