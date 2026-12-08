import { Preferences } from '@capacitor/preferences';

/**
 * Pequena camada sobre o Capacitor Preferences (no celular usa o armazenamento
 * nativo; no navegador usa o localStorage). Isolar aqui facilita os testes.
 */
export const armazenamento = {
  async ler<T>(chave: string): Promise<T | null> {
    const { value } = await Preferences.get({ key: chave });
    return value ? (JSON.parse(value) as T) : null;
  },
  async salvar(chave: string, valor: unknown): Promise<void> {
    await Preferences.set({ key: chave, value: JSON.stringify(valor) });
  },
};
