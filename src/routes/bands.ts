import { Elysia, t } from 'elysia'
import { LetrasCrawler } from '../services/crawlers/letras.crawler'
import { BandsRepository } from '../repositories/bands.repository'
import { SongsStatsService } from '../services/songsStats.services'
import { SongsRepository } from '../repositories/songs.repository'

const bandsRepository = new BandsRepository()
const songsRepository = new SongsRepository()
const songsStats = new SongsStatsService()

export const bandsRoutes = new Elysia({ prefix: '/bands' })

  // Listar todas as bandas
  .get('/findAll', async () => {
    const bands = await bandsRepository.findAll()
    return { status: true, data: bands }
  })

  // Buscar uma banda por ID
  .get('/findById/:id', async ({ params }) => {
    const band = await bandsRepository.findById(params.id)
    if (!band) {
      return { status: false, data: 'Banda não encontrada' }
    }
    return { status: true, data: band }
  }, {
    params: t.Object({
      id: t.Numeric()
    })
  })

  // Cadastrar uma banda
  .post('/add', async ({ body }) => {
    let url = 'https://www.letras.com.br/' + body.name.toLowerCase().replace(/\s+/g, '-')
    const band = await bandsRepository.create(body.name, url)
    if (!band) {
      return { status: false, data: 'Banda já cadastrada' }
    }
    return { status: true, data: band }
  }, {
    body: t.Object({
      name: t.String()
    })
  })

  // Deletar uma banda
  .delete('/delete/:id', async ({ params }) => {
    const band = await bandsRepository.delete(params.id)
    if (!band) {
      return { status: false, data: 'Banda não encontrada' }
    }
    return { status: true, data: 'Banda deletada com sucesso' }
  }, {
    params: t.Object({
      id: t.Numeric()
    })
  })

  // Disparar o scraping de uma banda
  .post('/scraping/:id', async ({ params }) => {
    const band = await bandsRepository.findById(Number(params.id))

    if (!band) {
      return { status: false, data: 'Banda não encontrada' }
    }

    const crawler = new LetrasCrawler()
    const songs = await crawler.getSongsAndLyrics(band.url)

    for (const song of songs) {
      const savedSong = await songsRepository.create(band.id, song.name, song.lyrics, song.url)
      if (!savedSong) continue
    }

    await songsStats.generateStats(band.id)

    return { status: true, data: songs }
  }, {
    params: t.Object({
      id: t.String()
    })
  })

  // Listar todas as bandas
  .get('/stats/:id', async ({ params }) => {
    const stats = await bandsRepository.getStats(Number(params.id))
    if (!stats) {
      return { status: false, data: 'Estatísticas não encontradas' }
    }
    return { status: true, data: stats }
  })