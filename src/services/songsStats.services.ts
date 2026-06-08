import { SongsRepository } from '../repositories/songs.repository'
import { wordFrequenciesRepository } from '../repositories/wordFrequencies.repository'
import { bandWordsSummaryRepository } from '../repositories/bandWordsSummary.repository'

const songsRepository = new SongsRepository()
const wordFrequencies = new wordFrequenciesRepository()
const bandWordsSummary = new bandWordsSummaryRepository()

export class SongsStatsService {

	async generateStats(bandId: number) { 
		const songs = await songsRepository.findByBandId(bandId)
		const lyrics = songs.map(song => song.lyrics).join(' ')

		await this.wordFrequencies(bandId, lyrics)
		await this.bandWordsSummary(bandId, lyrics)
	}

	async wordFrequencies(bandId: number, lyrics: string) {
		await wordFrequencies.deleteByBandId(bandId)

		const words = this.cleanLyrics(lyrics)

		// Conta a frequência de cada palavra
		const freq: Record<string, number> = {}
		for (const word of words) {
			if (word.length < 2) continue

			freq[word] = (freq[word] ?? 0) + 1
		}

		// Persiste cada palavra com sua frequência via loop
		for (const [word, count] of Object.entries(freq)) {
			await wordFrequencies.create(bandId, word, count)
		}
	}

	async bandWordsSummary(bandId: number, lyrics: string) {
		await bandWordsSummary.deleteByBandId(bandId)

		const words = this.cleanLyrics(lyrics)

		const wordsCount = words.length
		const distinctWordCount = new Set(words).size

		await bandWordsSummary.create(bandId, wordsCount, distinctWordCount)
	}

	private cleanLyrics(lyrics: string): string[] {
		return lyrics
		.replace(/<[^>]*>/g, ' ')
		.toLowerCase()
		.replace(/[^a-záàâãéèêíïóôõúüç\s]/g, '')
		.split(/\s+/)
		.filter(w => w.length > 0)
	}
}