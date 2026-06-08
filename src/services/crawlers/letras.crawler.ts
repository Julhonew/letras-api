import * as cheerio from 'cheerio'

export class LetrasCrawler {

  private readonly BATCH_SIZE = 10

  // Chamado pela rota — método principal
  async getSongsAndLyrics(url: string) { 
    const bandPage = await fetch(url)
    const bandHtml = await bandPage.text()
    const $ = cheerio.load(bandHtml)

    return this.readSongList($)
  }

  // Busca os links das músicas na página da banda
  private async readSongList($: cheerio.CheerioAPI) { 
    const songLinks: { name: string, url: string, lyrics: string }[] = []

    const elements = $('ul').eq(4).find('li a').toArray()

    // Processa em lotes de 10
    for (let i = 0; i < elements.length; i += this.BATCH_SIZE) {
      const batch = elements.slice(i, i + this.BATCH_SIZE)

      const results = await Promise.all(
        batch.map(async (el) => {
          const href = $(el).attr('href')
          const name = $(el).find('span.lyric-name').text().trim()

          if (!href) return null

          const lyrics = await this.readLyrics(href)
          if (!lyrics) return null

          return { name, url: href, lyrics }
        })
      )

      // Remove nulls e adiciona ao array principal
      const valid = results.filter(Boolean) as { name: string, url: string, lyrics: string }[]
      songLinks.push(...valid)
    }

    return songLinks
  }

  // Busca e extrai a letra de uma música
  private async readLyrics(url: string) { 
    const bandPage = await fetch(url)
    const bandHtml = await bandPage.text()
    const $ = cheerio.load(bandHtml)

    const lyrics = $('section.lyrics-section').html()?.trim()

    return lyrics ? lyrics : null
  }

}