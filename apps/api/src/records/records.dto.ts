import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger'
import { Transform, Type } from 'class-transformer'
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator'
import { CONDITIONS, GENRES, PALETTES, PATTERNS, SORTS } from './record.options.js'
import type { Condition, Genre, Palette, Pattern, Sort } from './record.options.js'

const Trim = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
const YEAR = { message: `Enter a year from 1900 to ${new Date().getFullYear() + 1}.` }

export class CreateRecordDto {
  @ApiProperty({ maxLength: 80 })
  @MaxLength(80, { message: 'Keep the title to 80 characters.' })
  @IsNotEmpty({ message: 'Enter a title.' })
  @IsString({ message: 'Enter a title.' })
  @Trim()
  title: string

  @ApiProperty({ maxLength: 80 })
  @MaxLength(80, { message: 'Keep the artist to 80 characters.' })
  @IsNotEmpty({ message: 'Enter an artist.' })
  @IsString({ message: 'Enter an artist.' })
  @Trim()
  artist: string

  @ApiProperty({ example: 1974 })
  @Max(new Date().getFullYear() + 1, YEAR)
  @Min(1900, YEAR)
  @IsInt(YEAR)
  year: number

  @ApiProperty({ enum: GENRES })
  @IsIn(GENRES, { message: 'Choose a genre.' })
  genre: Genre

  @ApiProperty({ enum: CONDITIONS })
  @IsIn(CONDITIONS, { message: 'Choose a condition.' })
  condition: Condition

  @ApiProperty({ minimum: 0, maximum: 5 })
  @Max(5, { message: 'Choose up to 5 stars.' })
  @Min(0, { message: 'Choose up to 5 stars.' })
  @IsInt({ message: 'Choose up to 5 stars.' })
  rating: number

  @ApiProperty({ maxLength: 1000 })
  @MaxLength(1000, { message: 'Keep the notes to 1,000 characters.' })
  @IsString({ message: 'Notes must be text.' })
  @Trim()
  notes: string

  @ApiProperty({ enum: PATTERNS })
  @IsIn(PATTERNS, { message: 'Choose a pattern.' })
  pattern: Pattern

  @ApiProperty({ enum: PALETTES })
  @IsIn(PALETTES, { message: 'Choose a colour.' })
  palette: Palette
}

export class UpdateRecordDto extends PartialType(CreateRecordDto, { skipNullProperties: false }) {}

export class ListRecordsDto {
  @ApiPropertyOptional()
  @MaxLength(80, { message: 'Search for up to 80 characters.' })
  @IsString()
  @IsOptional()
  @Trim()
  search?: string

  @ApiPropertyOptional({ enum: GENRES })
  @IsIn(GENRES)
  @IsOptional()
  genre?: Genre

  @ApiPropertyOptional({ enum: SORTS, default: 'newest' })
  @IsIn(SORTS)
  @IsOptional()
  sort: Sort = 'newest'

  @ApiPropertyOptional({ default: 24, maximum: 240 })
  @Max(240)
  @Min(1)
  @IsInt()
  @Type(() => Number)
  @IsOptional()
  limit: number = 24
}
