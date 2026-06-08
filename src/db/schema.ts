import { pgTable, serial, text, timestamp, integer } from 'drizzle-orm/pg-core'

// Tabela de bandas
export const bands = pgTable('bands', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  url: text('url').notNull(),
  createdAt: timestamp('created_at').defaultNow()
})

// Tabela de músicas
export const songs = pgTable('songs', {
  id: serial('id').primaryKey(),
  bandId: integer('band_id').references(() => bands.id),
  name: text('name').notNull(),
  lyrics: text('lyrics').notNull(),
  url: text('url').notNull(),
  createdAt: timestamp('created_at').defaultNow()
})

// Tabela de frequência de palavras
export const wordFrequencies = pgTable('word_frequencies', {
  id: serial('id').primaryKey(),
  bandId: integer('band_id').references(() => bands.id),
  word: text('word').notNull(),
  count: integer('count').notNull().default(1)
})

// Resumo agregado de palavras por banda
export const bandWordsSummary = pgTable('band_words_summary', {
  id: serial('id').primaryKey(),
  bandId: integer('band_id').references(() => bands.id),
  wordsCount: integer('words_count').notNull().default(1),
  distinctWordCount: integer('distinct_word_count').notNull().default(1)
})