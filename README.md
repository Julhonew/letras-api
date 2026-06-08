# Letras API

API que cadastra bandas/artistas, faz scraping das letras de suas músicas no [letras.com.br](https://www.letras.com.br) e gera estatísticas de frequência de palavras por banda.

## Stack

- [Bun](https://bun.sh) — runtime e gerenciador de pacotes
- [Elysia](https://elysiajs.com) — framework web
- [Drizzle ORM](https://orm.drizzle.team) + PostgreSQL — persistência de dados
- [Cheerio](https://cheerio.js.org) — scraping/parsing de HTML

## Como funciona

1. Uma banda é cadastrada via `POST /bands/add`, informando apenas o nome — a URL no letras.com.br é montada automaticamente a partir dele.
2. Ao chamar `GET /bands/scraping/:id`, o `LetrasCrawler` acessa a página da banda, percorre a lista de músicas (em lotes) e extrai o nome, a URL e a letra de cada uma, salvando-as via `SongsRepository`.
3. Logo em seguida, o `SongsStatsService` processa todas as letras da banda, limpa o texto (remove HTML, pontuação e normaliza para minúsculas) e gera:
   - a contagem de ocorrências de cada palavra (`word_frequencies`);
   - um resumo agregado com o total de palavras e a quantidade de palavras distintas (`band_words_summary`).
4. As estatísticas podem ser consultadas via `GET /bands/stats/:id`, que retorna o resumo e o top 10 de palavras mais frequentes da banda.

## Modelo de dados

- `bands` — bandas cadastradas (nome e URL de origem)
- `songs` — músicas vinculadas a uma banda (nome, URL e letra)
- `word_frequencies` — contagem de ocorrências de cada palavra por banda
- `band_words_summary` — resumo agregado (total de palavras e palavras distintas) por banda

O schema está definido em [src/db/schema.ts](src/db/schema.ts).

## Endpoints

Prefixo `/bands`:

| Método | Rota             | Descrição                                                        |
| ------ | ---------------- | ---------------------------------------------------------------- |
| GET    | `/findAll`       | Lista todas as bandas cadastradas                                 |
| GET    | `/findById/:id`  | Busca uma banda pelo ID                                           |
| POST   | `/add`           | Cadastra uma nova banda (`{ "name": string }`)                    |
| DELETE | `/delete/:id`    | Remove uma banda                                                  |
| GET    | `/scraping/:id`  | Dispara o scraping das músicas/letras da banda e gera as estatísticas |
| GET    | `/details/:id`   | Retorna os detalhes de uma banda                                  |
| GET    | `/stats/:id`     | Retorna o resumo de palavras e o top 10 mais frequentes da banda   |

## Pré-requisitos

- Docker (para subir a API e o banco PostgreSQL via `docker-compose`)

## Rodando o projeto

### Subir API e banco de dados

```bash
docker-compose up --build
```

O servidor sobe em `http://localhost:3000`. O código é montado como volume e o Bun roda em modo `--watch`, então alterações são aplicadas automaticamente, sem necessidade de rebuild.

### Rodar as migrations

```bash
docker compose exec api bunx drizzle-kit generate
docker compose exec api bunx drizzle-kit migrate
```

## Estrutura do projeto

```
src/
  index.ts                          # ponto de entrada da API (Elysia)
  db/
    index.ts                        # conexão com o banco (Drizzle + postgres-js)
    schema.ts                       # definição das tabelas
  routes/
    bands.ts                        # rotas de bandas (cadastro, scraping, estatísticas)
  repositories/
    bands.repository.ts             # acesso a dados de bandas e suas estatísticas
    songs.repository.ts             # acesso a dados de músicas
    wordFrequencies.repository.ts   # acesso a dados de frequência de palavras
    bandWordsSummary.repository.ts  # acesso ao resumo agregado de palavras
  services/
    crawlers/
      letras.crawler.ts             # scraping de músicas e letras no letras.com.br
    songsStats.services.ts          # geração das estatísticas de palavras por banda
drizzle/                            # arquivos de migration gerados pelo drizzle-kit
drizzle.config.ts                   # configuração do drizzle-kit
docker-compose.yml
dockerfile
```
