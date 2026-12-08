/** Testa a estratégia offline: receitas embutidas, cache e servidor. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { baixarDoServidor, lerDoCache, mesclar, receitasEmbutidas } from '../dados/api';

// O próprio pacote traz um "falso" AsyncStorage para testes.
jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('dados/api', () => {
  beforeEach(() => AsyncStorage.clear());

  it('o app já vem com receitas embutidas', () => {
    expect(receitasEmbutidas().length).toBeGreaterThan(0);
  });

  it('guarda no cache o que veio do servidor', async () => {
    const receitas = receitasEmbutidas().slice(0, 1);
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => receitas }) as never;
    await baixarDoServidor();
    expect(await lerDoCache()).toEqual(receitas);
  });

  it('dá erro quando o servidor responde com falha (e o cache continua vazio)', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 }) as never;
    await expect(baixarDoServidor()).rejects.toThrow('500');
    expect(await lerDoCache()).toBeNull();
  });

  it('servidor que responde com poucas receitas não esconde as embutidas', () => {
    const embutidas = receitasEmbutidas();
    const atualizada = { ...embutidas[0], nome: 'Nome atualizado' };
    const resultado = mesclar(embutidas, [atualizada]);
    expect(resultado).toHaveLength(embutidas.length);
    expect(resultado.find((r) => r.id === atualizada.id)?.nome).toBe('Nome atualizado');
  });

  it('receitas novas do servidor são acrescentadas', () => {
    const embutidas = receitasEmbutidas();
    const nova = { ...embutidas[0], id: 'receita-nova-do-servidor' };
    expect(mesclar(embutidas, [nova])).toHaveLength(embutidas.length + 1);
  });
});
