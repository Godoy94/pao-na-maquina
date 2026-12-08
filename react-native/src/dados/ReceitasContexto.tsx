/**
 * Contexto com a lista de receitas, disponível para todas as telas.
 * Qualquer tela pode chamar useReceitas() para ler as receitas.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Receita } from '@pao-na-maquina/motor-assistente';
import { baixarDoServidor, lerDoCache, mesclar, receitasEmbutidas, type OrigemDosDados } from './api';

interface EstadoReceitas {
  receitas: Receita[];
  carregando: boolean;
  origem: OrigemDosDados;
  buscarPorId: (id: string) => Receita | undefined;
}

const ReceitasContexto = createContext<EstadoReceitas | null>(null);

export function ProvedorDeReceitas({ children }: { children: ReactNode }) {
  // Já começa com as receitas embutidas: o app abre completo, sem esperar rede.
  const [receitas, setReceitas] = useState<Receita[]>(receitasEmbutidas);
  const [origem, setOrigem] = useState<OrigemDosDados>('embutido');

  useEffect(() => {
    let ativo = true; // evita atualizar o estado se o componente sair da tela

    async function atualizar() {
      const doCache = await lerDoCache().catch(() => null);
      if (doCache && ativo) {
        setReceitas(mesclar(receitasEmbutidas(), doCache));
        setOrigem('cache');
      }
      try {
        const doServidor = await baixarDoServidor();
        if (ativo) {
          setReceitas(mesclar(receitasEmbutidas(), doServidor));
          setOrigem('servidor');
        }
      } catch {
        // Sem internet ou back-end desligado: tudo bem, seguimos com o que já temos.
      }
    }

    atualizar();
    return () => {
      ativo = false;
    };
  }, []);

  const buscarPorId = (id: string) => receitas.find((r) => r.id === id);

  // "carregando" fica sempre falso: as receitas embutidas já estão na tela.
  return (
    <ReceitasContexto.Provider value={{ receitas, carregando: false, origem, buscarPorId }}>
      {children}
    </ReceitasContexto.Provider>
  );
}

export function useReceitas(): EstadoReceitas {
  const contexto = useContext(ReceitasContexto);
  if (!contexto) throw new Error('useReceitas precisa estar dentro de <ProvedorDeReceitas>');
  return contexto;
}
