import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { CreateRecordDto, ListRecordsDto, UpdateRecordDto } from './records.dto.js'
import { RecordsService } from './records.service.js'

// An address that isn't an id can't belong to a record, so it is "not found".
const Id = () => Param('id', new ParseUUIDPipe({ errorHttpStatusCode: 404 }))

@ApiTags('records')
@Controller('records')
export class RecordsController {
  constructor(private readonly records: RecordsService) {}

  @ApiOperation({ summary: 'List records: search, filter by genre, sort' })
  @Get()
  list(@Query() query: ListRecordsDto) {
    return this.records.list(query)
  }

  @ApiOperation({ summary: 'Count the records in each genre' })
  @Get('summary')
  summary() {
    return this.records.summary()
  }

  @ApiOperation({ summary: 'Get one record' })
  @Get(':id')
  get(@Id() id: string) {
    return this.records.get(id)
  }

  @ApiOperation({ summary: 'Add a record' })
  @Post()
  create(@Body() input: CreateRecordDto) {
    return this.records.create(input)
  }

  @ApiOperation({ summary: 'Change a record' })
  @Patch(':id')
  update(@Id() id: string, @Body() input: UpdateRecordDto) {
    return this.records.update(id, input)
  }

  @ApiOperation({ summary: 'Delete a record (it can be restored)' })
  @HttpCode(204)
  @Delete(':id')
  remove(@Id() id: string) {
    return this.records.remove(id)
  }

  @ApiOperation({ summary: 'Restore a deleted record' })
  @HttpCode(200)
  @Post(':id/restore')
  restore(@Id() id: string) {
    return this.records.restore(id)
  }
}
