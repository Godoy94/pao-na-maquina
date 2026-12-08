/**
 * Cria a tabela (se não existir) e carrega as receitas no Postgres.
 *
 * Fonte dos dados:
 *   1. dados-privados/receitas.json  -> livro completo (fica só na sua máquina)
 *   2. dados-exemplo/receitas-exemplo.json -> amostra com 4 receitas (vai para o GitHub)
 *
 * Uso: npm run semear
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import type { Receita } from '../receitas/receita.tipos.js';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, '..', '..', '..');

export function escolherArquivoDeReceitas(): { caminho: string; completo: boolean } {
  const completo = resolve(raiz, 'dados-privados', 'receitas.json');
  if (existsSync(completo)) return { caminho: completo, completo: true };
  return { caminho: resolve(raiz, 'dados-exemplo', 'receitas-exemplo.json'), completo: false };
}

export async function semear(pool: Pool): Promise<{ total: number; completo: boolean }> {
  const esquema = readFileSync(resolve(aqui, 'esquema.sql'), 'utf8');
  await pool.query(esquema);

  const { caminho, completo } = escolherArquivoDeReceitas();
  const arquivo = JSON.parse(readFileSync(caminho, 'utf8')) as { receitas: Receita[] };

  // Recarrega tudo: apaga e insere de novo, mantendo a ordem do livro.
  await pool.query('BEGIN');
  try {
    await pool.query('DELETE FROM receitas');
    for (const [ordem, r] of arquivo.receitas.entries()) {
      await pool.query(
        `INSERT INTO receitas
           (id, nome, ciclo, categoria, grupos_ingredientes, passos, observacoes, maquina, tags, pagina, ordem)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          r.id,
          r.nome,
          r.ciclo,
          r.categoria,
          JSON.stringify(r.gruposIngredientes),
          JSON.stringify(r.passos),
          JSON.stringify(r.observacoes),
          JSON.stringify(r.maquina),
          r.tags,
          r.pagina,
          ordem,
        ],
      );
    }
    await pool.query('COMMIT');
  } catch (erro) {
    await pool.query('ROLLBACK');
    throw erro;
  }
  return { total: arquivo.receitas.length, completo };
}

// Executa só quando chamado direto (npm run semear), não quando importado pelos testes.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL ?? 'postgres://pao:pao@localhost:5432/pao_na_maquina',
  });
  semear(pool)
    .then(({ total, completo }) => {
      console.log(`✔ ${total} receitas carregadas (${completo ? 'livro completo' : 'amostra de exemplo'}).`);
    })
    .catch((erro) => {
      console.error('Erro ao carregar as receitas:', erro);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
