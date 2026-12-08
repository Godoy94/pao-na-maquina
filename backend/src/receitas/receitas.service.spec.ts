import { NotFoundException } from '@nestjs/common';
import { ReceitasService } from './receitas.service.js';

/**
 * Teste unitário: em vez de um Postgres de verdade, usamos um "pool" falso
 * que só guarda o SQL e os valores recebidos. Assim testamos a montagem da consulta.
 */
function criarPoolFalso(linhas: unknown[] = []) {
  const chamadas: { sql: string; valores: unknown[] }[] = [];
  const pool = {
    query: async (sql: string, valores: unknown[] = []) => {
      chamadas.push({ sql, valores });
      return { rows: linhas, rowCount: linhas.length };
    },
  };
  return { pool, chamadas };
}

const linhaExemplo = {
  id: 'pao-de-leite',
  nome: 'Pão de Leite',
  ciclo: 'Ciclo Normal ou Sanduíche',
  categoria: 'paes',
  grupos_ingredientes: [],
  passos: [],
  observacoes: [],
  maquina: { opcoes: null, quantidadeMassa: null, cor: null },
  tags: [],
  pagina: 5,
};

describe('ReceitasService', () => {
  it('sem filtros, não usa WHERE', async () => {
    const { pool, chamadas } = criarPoolFalso();
    await new ReceitasService(pool as never).listar({});
    expect(chamadas[0].sql).not.toContain('WHERE');
  });

  it('usa parâmetros ($1, $2...) para os filtros, nunca o texto colado no SQL', async () => {
    const { pool, chamadas } = criarPoolFalso();
    await new ReceitasService(pool as never).listar({ categoria: 'bolos', tag: 'rapido', busca: "x'; DROP TABLE" });
    expect(chamadas[0].sql).toContain('categoria = $1');
    expect(chamadas[0].sql).toContain('$2 = ANY(tags)');
    expect(chamadas[0].sql).not.toContain('DROP');
    expect(chamadas[0].valores).toEqual(['bolos', 'rapido', "%x'; DROP TABLE%"]);
  });

  it('converte as colunas do banco para o formato da API', async () => {
    const { pool } = criarPoolFalso([linhaExemplo]);
    const receita = await new ReceitasService(pool as never).buscarPorId('pao-de-leite');
    expect(receita).toMatchObject({ id: 'pao-de-leite', gruposIngredientes: [] });
  });

  it('lança 404 quando a receita não existe', async () => {
    const { pool } = criarPoolFalso([]);
    await expect(new ReceitasService(pool as never).buscarPorId('nada')).rejects.toBeInstanceOf(NotFoundException);
  });
});
