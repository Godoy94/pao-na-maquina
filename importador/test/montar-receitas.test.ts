import { describe, expect, it } from 'vitest';
import type { Linha } from '../src/extrair-linhas';
import { montarReceitas, limparEspacos } from '../src/montar-receitas';
import { atribuirCategorias, gerarTags, garantirIdsUnicos } from '../src/classificar';

/**
 * Os testes usam linhas "falsas", no mesmo formato que o extrator produz.
 * Assim o CI não precisa do PDF (que não vai para o repositório).
 */
let topo = 20;
function linha(texto: string, opcoes: Partial<Linha> = {}): Linha {
  topo += 14;
  return {
    texto,
    pagina: 4,
    coluna: 0,
    topo,
    esquerda: 21,
    fonte: 'Calibri-Light',
    tamanho: 12,
    negrito: false,
    italico: false,
    recuada: false,
    ...opcoes,
  };
}
const titulo = (t: string) => linha(t, { fonte: 'Calibri', tamanho: 15, negrito: true });
const cabecalho = (t: string) => linha(t, { fonte: 'Calibri' });

const livroFalso: Linha[] = [
  titulo('Pão de Teste'),
  linha('(Ciclo Normal ou Sanduíche)', { italico: true }),
  cabecalho('Ingredientes para pães de 450g:'),
  linha('• 2/3 copo de água'),
  linha('• 1 colher (chá) de fermento biológico seco ins-'),
  linha('tantâneo .'),
  cabecalho('Ingredientes para pães de 900g'),
  linha('• 1 1/3 copo de água'),
  cabecalho('Modo de Preparo:'),
  linha('• Retirar a forma de assar de dentro da Panificadora.'),
  linha('• Pressionar o botão OPÇÕES: 1 (normal) ou 11'),
  linha('(sanduíche) .'),
  linha('• Pressionar o botão QUANTIDADE DA MASSA e'),
  linha('escolher a opção I (para pães 700g)'),
  titulo('Pão com Nome em'),
  titulo('Duas Linhas sem Glúten'),
  linha('(Ciclo Bolo)', { italico: true }),
  cabecalho('Ingredientes para pães de 600 g'),
  linha('• 1 copo de leite'),
  cabecalho('Modo de Preparo:'),
  linha('• Pressionar o botão OPÇÕES: 10 (bolo).'),
  linha('Dica: pode usar leite vegetal.', { recuada: true }),
];

describe('montarReceitas', () => {
  const { receitas } = montarReceitas(livroFalso);

  it('separa as receitas pelos títulos', () => {
    expect(receitas.map((r) => r.nome)).toEqual(['Pão de Teste', 'Pão com Nome em Duas Linhas sem Glúten']);
  });

  it('guarda o ciclo exatamente como no livro', () => {
    expect(receitas[0].ciclo).toBe('Ciclo Normal ou Sanduíche');
  });

  it('cria um grupo de ingredientes por tamanho, sem mudar quantidades', () => {
    const [g450, g900] = receitas[0].gruposIngredientes;
    expect(g450.tamanho).toBe('450 g');
    expect(g450.itens).toEqual(['2/3 copo de água', '1 colher (chá) de fermento biológico seco instantâneo.']);
    expect(g900.tamanho).toBe('900 g');
    expect(g900.itens).toEqual(['1 1/3 copo de água']);
  });

  it('junta passos quebrados em várias linhas e extrai os botões da máquina', () => {
    expect(receitas[0].passos[1]).toBe('Pressionar o botão OPÇÕES: 1 (normal) ou 11 (sanduíche).');
    expect(receitas[0].maquina.opcoes).toBe('1 (normal) ou 11 (sanduíche)');
    expect(receitas[0].maquina.quantidadeMassa).toBe('escolher a opção I (para pães 700g)');
  });

  it('caixas de texto recuadas viram observações', () => {
    expect(receitas[1].observacoes).toEqual(['Dica: pode usar leite vegetal.']);
  });
});

describe('classificação', () => {
  it('gera tags a partir do nome, ciclo e tamanhos', () => {
    const { receitas } = montarReceitas(livroFalso);
    atribuirCategorias(receitas);
    const tags = gerarTags(receitas[1]);
    expect(tags).toContain('sem-gluten');
    expect(tags).toContain('tamanho-600g');
  });

  it('diferencia receitas com o mesmo nome pelo ciclo', () => {
    const { receitas } = montarReceitas([
      titulo('Pão Ultra Rápido'),
      linha('(Ciclo Ultra Rápido I)'),
      titulo('Pão Ultra Rápido'),
      linha('(Ciclo Ultra Rápido II)'),
    ]);
    garantirIdsUnicos(receitas);
    expect(receitas.map((r) => r.id)).toEqual(['pao-ultra-rapido-ultra-rapido-i', 'pao-ultra-rapido-ultra-rapido-ii']);
  });
});

describe('limparEspacos', () => {
  it('tira espaço antes da pontuação sem mudar o texto', () => {
    expect(limparEspacos('•  Fechar  a tampa .')).toBe('• Fechar a tampa.');
  });
});
