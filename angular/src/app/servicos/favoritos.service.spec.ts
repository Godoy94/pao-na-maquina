import { TestBed } from '@angular/core/testing';

import { FavoritosService } from './favoritos.service';

describe('FavoritosService', () => {
  beforeEach(() => localStorage.clear());

  it('liga e desliga um favorito', () => {
    const servico = TestBed.inject(FavoritosService);
    servico.alternar('pao-de-leite');
    expect(servico.ehFavorito('pao-de-leite')).toBe(true);
    servico.alternar('pao-de-leite');
    expect(servico.ehFavorito('pao-de-leite')).toBe(false);
  });
});
