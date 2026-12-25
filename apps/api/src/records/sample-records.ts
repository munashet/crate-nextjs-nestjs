import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { VinylRecord } from './record.entity.js'
import type { Condition, Genre, Palette, Pattern } from './record.options.js'

type Row = [string, string, number, Genre, Condition, number, Pattern, Palette, string]

// Invented albums by invented artists.
const SAMPLES: Row[] = [
  [
    'Blue Hour Traffic',
    'The Marlow Quintet',
    1961,
    'Jazz',
    'Very good',
    5,
    'rings',
    'cobalt',
    'Found at a market stall in Kalk Bay. The second side is the one to play late at night.',
  ],
  [
    'Paper Suns',
    'Odile Marchetti',
    1974,
    'Folk',
    'Near mint',
    4,
    'sun',
    'butter',
    'Original lyric sheet still inside the sleeve.',
  ],
  [
    'Night Bus Home',
    'Kilo & The Commuters',
    1998,
    'Hip-hop',
    'Good',
    4,
    'bars',
    'night',
    'Light crackle on the opening track, clean after that.',
  ],
  [
    'Highveld Static',
    'Thandeka Voss',
    2016,
    'Electronic',
    'Mint',
    5,
    'waves',
    'tomato',
    'Recorded during one summer of thunderstorms.',
  ],
  ['Soft Machinery', 'Pale Engine', 1983, 'Electronic', 'Very good', 3, 'blocks', 'sky', ''],
  [
    'Mango Season',
    'Baba Tunde Orchestra',
    1973,
    'Afrobeat',
    'Good',
    5,
    'arcs',
    'pink',
    'One seventeen-minute song per side. Nobody has ever sat still through it.',
  ],
  ['Small Hours, Big Rooms', 'Ines Calloway', 1969, 'Soul', 'Near mint', 4, 'dots', 'forest', ''],
  [
    'Glass Tide',
    'Harbour Ghost',
    2009,
    'Ambient',
    'Mint',
    4,
    'waves',
    'sky',
    'Best on headphones, with the window open.',
  ],
  [
    'Loud Furniture',
    'The Upstairs Neighbours',
    1979,
    'Rock',
    'Worn',
    3,
    'slant',
    'tomato',
    'The sleeve has lived a life. The record still plays.',
  ],
  ['Lilac Theory', 'June Abernathy', 1986, 'Soul', 'Very good', 4, 'rings', 'lilac', ''],
  ['Cartwheel', 'Dust Parade', 1971, 'Rock', 'Good', 4, 'arcs', 'butter', ''],
  [
    'Second Breakfast',
    'Milo Okonkwo Trio',
    1959,
    'Jazz',
    'Very good',
    5,
    'blocks',
    'forest',
    'The oldest one here, and the first one bought.',
  ],
  ['Slow Satellites', 'Vera Lindqvist', 2021, 'Ambient', 'Mint', 3, 'dots', 'night', ''],
  [
    'Sunday Mechanics',
    'Oil & Honey',
    1977,
    'Soul',
    'Near mint',
    5,
    'slant',
    'cobalt',
    'A gift. Not for lending.',
  ],
  [
    'Red Dust Radio',
    'Sipho and the Long Road',
    1984,
    'Afrobeat',
    'Very good',
    4,
    'sun',
    'tomato',
    '',
  ],
  [
    'Everything Is Percussion',
    'Anya Brandt',
    2004,
    'Electronic',
    'Near mint',
    4,
    'bars',
    'pink',
    '',
  ],
  ['The Quiet Orchard', 'Tom Fennimore', 1968, 'Folk', 'Good', 3, 'dots', 'butter', ''],
  [
    'Corner Shop Kings',
    'Deacon Rhymes',
    1994,
    'Hip-hop',
    'Very good',
    5,
    'blocks',
    'lilac',
    'Two copies went into making one good one.',
  ],
  ['Moonlit Escalator', 'Neon Laundry', 1989, 'Electronic', 'Good', 3, 'slant', 'night', ''],
  ['Letters to the Coast', 'Marguerite Sable', 1964, 'Jazz', 'Near mint', 4, 'waves', 'forest', ''],
  ['Pocket Weather', 'Low Winter Sun', 2013, 'Folk', 'Mint', 4, 'rings', 'sky', ''],
  ['Lagos Express', 'Fela Adeyemi Jr. Band', 1976, 'Afrobeat', 'Good', 5, 'bars', 'butter', ''],
  ['Amplifier Garden', 'Velvet Tractor', 1992, 'Rock', 'Very good', 4, 'sun', 'lilac', ''],
  [
    'Warm Concrete',
    'Zola Hendricks',
    2024,
    'Soul',
    'Mint',
    5,
    'arcs',
    'cobalt',
    'Bought on the day it came out.',
  ],
]

const DAY = 24 * 60 * 60 * 1000

@Injectable()
export class SampleRecords implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly log = new Logger(SampleRecords.name)
  private timer?: NodeJS.Timeout

  constructor(@InjectRepository(VinylRecord) private readonly records: Repository<VinylRecord>) {}

  async onApplicationBootstrap() {
    if (process.env.SAMPLE_RECORDS === 'off') return
    // An empty database is filled, so nobody opens the app on a blank page.
    if ((await this.records.count({ withDeleted: true })) === 0) await this.reset()
    if (process.env.DEMO_RESET === 'on') {
      this.timer = setInterval(() => this.reset().catch((error) => this.log.error(error)), DAY)
    }
  }

  onApplicationShutdown() {
    clearInterval(this.timer)
  }

  /** Puts the crate back to the sample records, in one step so nobody sees it empty. */
  async reset() {
    const now = Date.now()
    await this.records.manager.transaction(async (db) => {
      await db.createQueryBuilder().delete().from(VinylRecord).execute()
      await db.insert(
        VinylRecord,
        SAMPLES.map(
          ([title, artist, year, genre, condition, rating, pattern, palette, notes], i) => ({
            ...{ title, artist, year, genre, condition, rating, pattern, palette, notes },
            createdAt: new Date(now - (i + 1) * 31 * 3_600_000),
          }),
        ),
      )
    })
  }
}
