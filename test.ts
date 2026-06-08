// import { LetrasCrawler } from './src/services/crawlers/letras.crawler'
// 
// const crawler = new LetrasCrawler()
// const result = await crawler.init('https://www.letras.com.br/oficina-g3')
// console.log(result)

import { SongsStatsService } from './src/services/songsStats.services'

const crawler = new SongsStatsService()
const result = await crawler.generateStats(1) // Pass the band ID
console.log(result)