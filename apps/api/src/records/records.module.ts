import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { VinylRecord } from './record.entity.js'
import { RecordsController } from './records.controller.js'
import { RecordsService } from './records.service.js'
import { SampleRecords } from './sample-records.js'

@Module({
  imports: [TypeOrmModule.forFeature([VinylRecord])],
  controllers: [RecordsController],
  providers: [RecordsService, SampleRecords],
})
export class RecordsModule {}
