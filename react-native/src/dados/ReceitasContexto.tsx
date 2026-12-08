/**
 * Contexto com a lista de receitas, disponível para todas as telas.
 * Qualquer tela pode chamar useReceitas() para ler as receitas.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Receita } from '@pao-na-maquina/motor-assistente';
import { baixarDoServidor, lerDoCache, receitasDeExemplo, type OrigemDosDados } from './api';

interface EstadoReceitas {
  receitas: Receita[];
  carregando: boolean;
  origem: OrigemDosDados | null;
  buscarPorId: (id: string) => Receita | undefined;
}

const ReceitasContexto = createContext<EstadoReceitas | null>(null);

export function ProvedorDeReceitas({ children }: { children: ReactNode }) {
  const [receitas, setReceitas] = useState<Receita[]>([]);
  const [origem, setOrigem] = useState<OrigemDosDados | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true; // evita atualizar o estado se o componente sair da tela

    async function carregar() {
      const doCache = await lerDoCache().catch(() => null);
      if (doCache && ativo) {
        setReceitas(doCache);
        setOrigem('cache');
        setCarregando(false);
      }
      try {
        const doServidor = await baixarDoServidor();
        if (ativo) {
          setReceitas(doServidor);
          setOrigem('servidor');
        }
      } catch {
        // Sem internet ou back-end desligado: se não havia cache, usa o exemplo.
        if (!doCache && ativo) {
          setReceitas(receitasDeExemplo());
          setOrigem('exemplo');
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, []);

  const buscarPorId = (id: string) => receitas.find((r) => r.id === id);

  return (
    <ReceitasContexto.Provider value={{ receitas, carregando, origem, buscarPorId }}>
      {children}
    </ReceitasContexto.Provider>
  );
}

export function useReceitas(): EstadoReceitas {
  const contexto = useContext(ReceitasContexto);
  if (!contexto) throw new Error('useReceitas precisa estar dentro de <ProvedorDeReceitas>');
  return contexto;
}
