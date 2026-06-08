import { Elysia } from 'elysia'
import { bandsRoutes } from './routes/bands'

const app = new Elysia()
  .get('/', () => ({ status: 'Letras API running' }))
  .use(bandsRoutes)
  .listen(3000)

console.log(`Server running at http://localhost:${app.server?.port}`)