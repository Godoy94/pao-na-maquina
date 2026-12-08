import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../banco/banco.module.js';
import { ListarReceitasDto } from './listar-receitas.dto.js';
import { Receita } from './receita.tipos.js';

/** Linha como vem do banco (nomes de coluna em snake_case). */
interface LinhaReceita {
  id: string;
  nome: string;
  ciclo: string | null;
  categoria: string;
  grupos_ingredientes: Receita['gruposIngredientes'];
  passos: string[];
  observacoes: string[];
  maquina: Receita['maquina'];
  tags: string[];
  pagina: number;
}

function paraReceita(linha: LinhaReceita): Receita {
  return {
    id: linha.id,
    nome: linha.nome,
    ciclo: linha.ciclo,
    categoria: linha.categoria,
    gruposIngredientes: linha.grupos_ingredientes,
    passos: linha.passos,
    observacoes: linha.observacoes,
    maquina: linha.maquina,
    tags: linha.tags,
    pagina: linha.pagina,
  };
}

@Injectable()
export class ReceitasService {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  /**
   * Lista receitas com filtros opcionais.
   * Os valores entram como parâmetros ($1, $2...) e nunca são colados no SQL,
   * o que evita SQL injection.
   */
  async listar(filtros: ListarReceitasDto): Promise<Receita[]> {
    const condicoes: string[] = [];
    const valores: unknown[] = [];

    if (filtros.categoria) {
      valores.push(filtros.categoria);
      condicoes.push(`categoria = $${valores.length}`);
    }

    if (filtros.tag) {
      valores.push(filtros.tag);
      condicoes.push(`$${valores.length} = ANY(tags)`);
    }

    if (filtros.busca?.trim()) {
      valores.push(`%${filtros.busca.trim()}%`);
      // unaccent deixaria a busca sem acento, mas exige extensão. Usamos ILIKE simples.
      condicoes.push(`(nome ILIKE $${valores.length} OR grupos_ingredientes::text ILIKE $${valores.length})`);
    }

    const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
    const resultado = await this.pool.query<LinhaReceita>(
      `SELECT * FROM receitas ${where} ORDER BY ordem, nome`,
      valores,
    );
    return resultado.rows.map(paraReceita);
  }

  async buscarPorId(id: string): Promise<Receita> {
    const resultado = await this.pool.query<LinhaReceita>('SELECT * FROM receitas WHERE id = $1', [id]);
    if (resultado.rowCount === 0) {
      throw new NotFoundException(`Receita "${id}" não encontrada.`);
    }
    return paraReceita(resultado.rows[0]);
  }
}
