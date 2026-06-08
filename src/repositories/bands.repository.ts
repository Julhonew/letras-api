import { db } from '../db'
import { bands, bandWordsSummary, wordFrequencies } from '../db/schema'
import { eq, desc } from 'drizzle-orm'

export class BandsRepository {

  private table = bands  // ← referência à tabela

  async findAll() {
    return db.select().from(this.table)
  }

  async findById(id: number) {
    const result = await db.select().from(this.table).where(eq(this.table.id, id))
    return result[0] ?? null
  }

  async findByName(name: string) {
    const result = await db.select().from(this.table).where(eq(this.table.name, name))
    return result[0] ?? null
  }

  async create(name: string, url: string) {
    const existing = await this.findByName(name)
    if (existing) return null

    const result = await db.insert(this.table).values({ name, url }).returning()
    return result[0]
  }

  async delete(id: number) {
    const existing = await this.findById(id)
    if (!existing) return null

    await db.delete(this.table).where(eq(this.table.id, id))
    return existing
  }

  async getStats(bandId: number) {
    const band = await this.findById(bandId)
    if (!band) return null

    const summary = await db
      .select()
      .from(bandWordsSummary)
      .where(eq(bandWordsSummary.bandId, bandId))

    const top10Words = await db
      .select({ word: wordFrequencies.word, count: wordFrequencies.count })
      .from(wordFrequencies)
      .where(eq(wordFrequencies.bandId, bandId))
      .orderBy(desc(wordFrequencies.count))
      .limit(10)

    return {
      band,
      wordsCount: summary[0]?.wordsCount ?? 0,
      distinctWordCount: summary[0]?.distinctWordCount ?? 0,
      top10Words
    }
  }
}