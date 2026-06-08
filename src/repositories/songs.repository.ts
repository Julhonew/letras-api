import { db } from '../db'
import { songs } from '../db/schema'
import { eq, and } from 'drizzle-orm'

// repositories/songs.repository.ts
export class SongsRepository {

  private table = songs

  async findAll() {
    return db.select().from(this.table)
  }

  async findById(id: number) {
    const result = await db.select().from(this.table).where(eq(this.table.id, id))
    return result[0] ?? null
  }

  async findByBandId(bandId: number): Promise<{ id: number, bandId: number, name: string, lyrics: string, url: string }[]> {
    return db.select().from(this.table).where(eq(this.table.bandId, bandId))
  }

  async findByBandIdAndName(bandId: number, name: string) {
    const result = await db
      .select()
      .from(this.table)
      .where(and(
        eq(this.table.bandId, bandId),
        eq(this.table.name, name)
      ))
    return result[0] ?? null
  }

  async create(bandId: number, name: string, lyrics: string, url: string) {
    const existing = await this.findByBandIdAndName(bandId, name)
    if (existing) return null

    const result = await db.insert(this.table).values({ bandId, name, lyrics, url }).returning()
    return result[0]
  }
}