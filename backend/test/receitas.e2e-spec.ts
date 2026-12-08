import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Pool } from 'pg';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { semear } from '../src/banco/semear.js';

/**
 * Testes de ponta a ponta da API. Precisam de um Postgres rodando
 * (DATABASE_URL). No CI usamos um serviço Postgres do GitHub Actions.
 */
describe('API de receitas (e2e)', () => {
  let app: INestApplication;
  let pool: Pool;

  beforeAll(async () => {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL ?? 'postgres://pao:pao@localhost:5432/pao_na_maquina',
    });
    await semear(pool);

    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await pool.end();
  });

  it('GET /saude responde ok', async () => {
    await request(app.getHttpServer()).get('/saude').expect(200).expect({ status: 'ok' });
  });

  it('GET /receitas devolve a lista de receitas', async () => {
    const resposta = await request(app.getHttpServer()).get('/receitas').expect(200);
    expect(Array.isArray(resposta.body)).toBe(true);
    expect(resposta.body.length).toBeGreaterThan(0);
    expect(resposta.body[0]).toHaveProperty('gruposIngredientes');
  });

  it('GET /receitas?busca=banana encontra receitas com banana', async () => {
    const resposta = await request(app.getHttpServer()).get('/receitas').query({ busca: 'banana' }).expect(200);
    expect(resposta.body.length).toBeGreaterThan(0);
    for (const r of resposta.body) {
      const texto = JSON.stringify(r).toLowerCase();
      expect(texto).toContain('banana');
    }
  });

  it('GET /receitas?categoria=... filtra por categoria', async () => {
    const resposta = await request(app.getHttpServer()).get('/receitas').query({ categoria: 'bolos' }).expect(200);
    for (const r of resposta.body) expect(r.categoria).toBe('bolos');
  });

  it('GET /receitas?categoria=invalida responde 400', async () => {
    await request(app.getHttpServer()).get('/receitas').query({ categoria: 'invalida' }).expect(400);
  });

  it('GET /receitas/:id devolve uma receita', async () => {
    const resposta = await request(app.getHttpServer()).get('/receitas/pao-branco-tradicional').expect(200);
    expect(resposta.body.nome).toBe('Pão Branco Tradicional');
  });

  it('GET /receitas/:id inexistente responde 404', async () => {
    await request(app.getHttpServer()).get('/receitas/nao-existe').expect(404);
  });
});
