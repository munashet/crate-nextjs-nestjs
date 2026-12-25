import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { type FindOptionsOrder, ILike, IsNull, Not, Repository } from 'typeorm'
import { VinylRecord } from './record.entity.js'
import type { Sort } from './record.options.js'
import type { CreateRecordDto, ListRecordsDto, UpdateRecordDto } from './records.dto.js'

const ORDER: Record<Sort, FindOptionsOrder<VinylRecord>> = {
  newest: { createdAt: 'DESC', id: 'ASC' },
  title: { title: 'ASC', id: 'ASC' },
  artist: { artist: 'ASC', year: 'ASC', id: 'ASC' },
  year: { year: 'ASC', id: 'ASC' },
  rating: { rating: 'DESC', title: 'ASC', id: 'ASC' },
}

/** A public demo needs a ceiling. Deleted records count too, because they still take up room. */
const MOST_RECORDS = 500

@Injectable()
export class RecordsService {
  constructor(@InjectRepository(VinylRecord) private readonly records: Repository<VinylRecord>) {}

  async list({ search, genre, sort, limit }: ListRecordsDto) {
    const inGenre = genre ? { genre } : {}
    // % and _ mean "anything" to the database, so a typed one has to be escaped.
    const text = search ? ILike(`%${search.replace(/[\\%_]/g, '\\$&')}%`) : undefined
    const where = text
      ? [
          { ...inGenre, title: text },
          { ...inGenre, artist: text },
        ]
      : inGenre
    const [items, total] = await this.records.findAndCount({
      where,
      order: ORDER[sort],
      take: limit,
    })
    return { items, total }
  }

  async summary() {
    const genres = await this.records
      .createQueryBuilder('r')
      .select('r.genre', 'genre')
      .addSelect('count(*)::int', 'count')
      .addSelect('min(r.year)::int', 'from')
      .addSelect('max(r.year)::int', 'to')
      .groupBy('r.genre')
      .orderBy('r.genre')
      .getRawMany<{ genre: string; count: number; from: number; to: number }>()
    return { total: genres.reduce((sum, g) => sum + g.count, 0), genres }
  }

  async get(id: string) {
    const record = await this.records.findOneBy({ id })
    if (!record) throw new NotFoundException('That record is not in the crate.')
    return record
  }

  async create(input: CreateRecordDto) {
    if ((await this.records.count({ withDeleted: true })) >= MOST_RECORDS) {
      throw new ConflictException('The crate is full. Please try again tomorrow.')
    }
    const { id } = await this.records.save(this.records.create(input))
    return this.get(id)
  }

  async update(id: string, input: UpdateRecordDto) {
    const record = await this.get(id)
    await this.records.save(this.records.merge(record, input))
    return this.get(id)
  }

  async remove(id: string) {
    const { affected } = await this.records.softDelete({ id, deletedAt: IsNull() })
    if (!affected) throw new NotFoundException('That record is not in the crate.')
  }

  async restore(id: string) {
    await this.records.restore({ id, deletedAt: Not(IsNull()) })
    return this.get(id)
  }
}
