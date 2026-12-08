import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { detectarFiltros, detectarIngredientes, responder, trechosDoTexto } from '../src/assistente';
import type { ArquivoReceitas } from '../src/tipos';

// Os testes usam só a amostra pública (4 receitas), para poderem rodar no CI sem o livro completo.
const amostra: ArquivoReceitas = JSON.parse(
  readFileSync(resolve(__dirname, '../../dados-exemplo/receitas-exemplo.json'), 'utf8'),
);
const receitas = amostra.receitas;

describe('detecção da pergunta', () => {
  it('encontra ingredientes ignorando acentos e maiúsculas', () => {
    expect(detectarIngredientes('Tenho BANANA e Aveia, que pão eu faço?')).toEqual(['banana', 'aveia']);
  });

  it('detecta filtros', () => {
    expect(detectarFiltros('quero um pão sem glúten de 600g')).toMatchObject({ semGluten: true, tamanho: '600 g' });
    expect(detectarFiltros('algum bolo rápido?')).toMatchObject({ rapido: true });
  });
});

describe('respostas', () => {
  it('banana + aveia traz o Pão de Banana, Aveia e Castanha primeiro', () => {
    const r = responder('Tenho banana e aveia, que pão eu faço?', receitas);
    expect(r.receitas[0].receita.nome).toBe('Pão de Banana, Aveia e Castanha');
    expect(r.receitas.map((x) => x.receita.nome)).toContain('Pão Rápido de Banana');
    expect(r.texto).toContain('Pão de Banana, Aveia e Castanha');
  });

  it('nunca devolve receita que não está na base', () => {
    const r = responder('receita com abacaxi e morango', receitas);
    expect(r.receitas).toHaveLength(0);
    expect(r.texto).toContain('Não encontrei');
  });

  it('filtro obrigatório: sem glúten não devolve pães comuns', () => {
    const r = responder('pão sem glúten', receitas);
    for (const x of r.receitas) expect(x.receita.tags).toContain('sem-gluten');
  });

  it('pergunta vazia pede mais detalhes', () => {
    const r = responder('oi', receitas);
    expect(r.receitas).toHaveLength(0);
    expect(r.texto).toContain('Não entendi');
  });
});

describe('trechosDoTexto', () => {
  it('separa os nomes em negrito', () => {
    expect(trechosDoTexto('Tem o **Pão de Leite**.')).toEqual([
      { texto: 'Tem o ', negrito: false },
      { texto: 'Pão de Leite', negrito: true },
      { texto: '.', negrito: false },
    ]);
  });
});
