/** Testa a estratégia offline: baixa, salva no cache e lê do cache. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { baixarDoServidor, lerDoCache, receitasDeExemplo } from '../dados/api';

// O próprio pacote traz um "falso" AsyncStorage para testes.
jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('dados/api', () => {
  beforeEach(() => AsyncStorage.clear());

  it('o app já vem com receitas de exemplo', () => {
    expect(receitasDeExemplo().length).toBeGreaterThan(0);
  });

  it('guarda no cache o que veio do servidor', async () => {
    const receitas = receitasDeExemplo().slice(0, 1);
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => receitas }) as never;
    await baixarDoServidor();
    expect(await lerDoCache()).toEqual(receitas);
  });

  it('dá erro quando o servidor responde com falha (e o cache continua vazio)', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 }) as never;
    await expect(baixarDoServidor()).rejects.toThrow('500');
    expect(await lerDoCache()).toBeNull();
  });
});
