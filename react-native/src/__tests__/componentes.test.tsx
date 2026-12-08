/**
 * Testes de componentes com a Testing Library:
 * desenhamos o componente (render é assíncrono nesta versão, por isso o await) "de mentira" e conferimos o que aparece na tela.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Chip } from '../componentes/Chip';
import { Selo } from '../componentes/Selo';

describe('Selo', () => {
  it('mostra o texto', async () => {
    await render(<Selo texto="Ciclo Normal" />);
    expect(screen.getByText('Ciclo Normal')).toBeTruthy();
  });
});

describe('Chip', () => {
  it('avisa quando é tocado e informa se está ativo', async () => {
    const aoTocar = jest.fn();
    await render(<Chip texto="Sem glúten" ativo aoTocar={aoTocar} />);
    await fireEvent.press(screen.getByRole('button'));
    expect(aoTocar).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button').props.accessibilityState).toMatchObject({ selected: true });
  });
});
