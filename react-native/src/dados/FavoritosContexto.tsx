/**
 * Favoritos ficam só no aparelho (não há login).
 * Guardamos a lista de ids das receitas no AsyncStorage.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const CHAVE = 'pao-na-maquina:favoritos';

interface EstadoFavoritos {
  favoritos: string[];
  ehFavorito: (id: string) => boolean;
  alternar: (id: string) => void;
}

const FavoritosContexto = createContext<EstadoFavoritos | null>(null);

export function ProvedorDeFavoritos({ children }: { children: ReactNode }) {
  const [favoritos, setFavoritos] = useState<string[]>([]);

  // Lê os favoritos salvos quando o app abre.
  useEffect(() => {
    AsyncStorage.getItem(CHAVE).then((texto) => {
      if (texto) setFavoritos(JSON.parse(texto));
    });
  }, []);

  function alternar(id: string) {
    setFavoritos((atuais) => {
      const novos = atuais.includes(id) ? atuais.filter((f) => f !== id) : [...atuais, id];
      AsyncStorage.setItem(CHAVE, JSON.stringify(novos));
      return novos;
    });
  }

  const ehFavorito = (id: string) => favoritos.includes(id);

  return (
    <FavoritosContexto.Provider value={{ favoritos, ehFavorito, alternar }}>{children}</FavoritosContexto.Provider>
  );
}

export function useFavoritos(): EstadoFavoritos {
  const contexto = useContext(FavoritosContexto);
  if (!contexto) throw new Error('useFavoritos precisa estar dentro de <ProvedorDeFavoritos>');
  return contexto;
}
