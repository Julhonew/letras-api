import { db } from '../db'
import { bandWordsSummary } from '../db/schema'
import { eq } from 'drizzle-orm'

// repositories/bandWordsSummary.repository.ts
export class bandWordsSummaryRepository {

  private table = bandWordsSummary

  async deleteByBandId(bandId: number) {
    return db.delete(this.table).where(eq(this.table.bandId, bandId))
  }

  async create(bandId: number, wordsCount: number, distinctWordCount: number) {
    const result = await db.insert(this.table).values({ bandId, wordsCount, distinctWordCount }).returning()
    return result[0]
  }
}