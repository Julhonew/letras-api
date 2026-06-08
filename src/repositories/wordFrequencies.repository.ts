import { db } from '../db'
import { wordFrequencies } from '../db/schema'
import { eq } from 'drizzle-orm'

// repositories/wordFrequencies.repository.ts
export class wordFrequenciesRepository {

  private table = wordFrequencies

  async deleteByBandId(bandId: number) {
    return db.delete(this.table).where(eq(this.table.bandId, bandId))
  }

  async create(bandId: number, word: string, count: number) {    
    const result = await db.insert(this.table).values({ bandId, word, count }).returning()
    return result[0]
  }
}