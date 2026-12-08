import { describe, expect, it } from 'vitest';
import exemplo from '../../dados-exemplo/receitas-exemplo.json';
import type { Receita } from '../src/tipos';
import {
  filtrarReceitas,
  gruposDoTamanho,
  resumoDaMaquina,
  resumoDosTamanhos,
  tamanhosDaReceita,
  receitaDoDia,
} from '../src/apresentacao';

const receitas = exemplo.receitas as Receita[];
const paoBranco = receitas.find((r) => r.id === 'pao-branco-tradicional')!;

describe('tamanhos', () => {
  it('lista os tamanhos na ordem do livro', () => {
    expect(tamanhosDaReceita(paoBranco)).toEqual(['450 g', '600 g', '900 g']);
    expect(resumoDosTamanhos(paoBranco)).toBe('450 · 600 · 900 g');
  });

  it('mostra só os ingredientes do tamanho escolhido, sem alterar quantidades', () => {
    const grupos = gruposDoTamanho(paoBranco, '600 g');
    expect(grupos).toHaveLength(1);
    expect(grupos[0].itens[0]).toBe('1 copo de água');
  });
});

describe('resumoDaMaquina', () => {
  it('separa o número do botão e a explicação entre parênteses', () => {
    const [opcoes, quantidade] = resumoDaMaquina(paoBranco);
    expect(opcoes).toEqual({ titulo: 'Opções', valor: '1 ou 11', detalhe: 'normal ou sanduíche' });
    expect(quantidade.valor).toBe('I ou II');
  });
});

describe('filtrarReceitas', () => {
  it('busca sem acento no nome e nos ingredientes', () => {
    expect(filtrarReceitas(receitas, { busca: 'pao rapido' }).map((r) => r.nome)).toEqual(['Pão Rápido de Banana']);
    expect(filtrarReceitas(receitas, { busca: 'aveia' }).map((r) => r.id)).toContain('pao-de-banana-aveia-e-castanha');
  });

  it('filtra por categoria e ordena de A a Z', () => {
    const bolos = filtrarReceitas(receitas, { categoria: 'bolos' });
    expect(bolos.every((r) => r.categoria === 'bolos')).toBe(true);
    const nomes = filtrarReceitas(receitas, {}).map((r) => r.nome);
    expect(nomes).toEqual([...nomes].sort((a, b) => a.localeCompare(b, 'pt-BR')));
  });
});

describe('receitaDoDia', () => {
  it('é sempre a mesma no mesmo dia', () => {
    const dia = new Date('2026-12-07T10:00:00Z');
    expect(receitaDoDia(receitas, dia)).toBe(receitaDoDia(receitas, new Date('2026-12-07T11:00:00Z')));
  });
});
