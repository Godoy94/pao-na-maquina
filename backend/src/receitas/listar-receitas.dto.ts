import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export const CATEGORIAS = [
  'paes',
  'sem-gluten-integrais',
  'paes-doces',
  'bolos',
  'massas',
  'doces-geleias',
] as const;

/** Parâmetros aceitos em GET /receitas?categoria=&busca=&tag= */
export class ListarReceitasDto {
  @IsOptional()
  @IsIn(CATEGORIAS, { message: `categoria deve ser uma de: ${CATEGORIAS.join(', ')}` })
  categoria?: (typeof CATEGORIAS)[number];

  @IsOptional()
  @IsString()
  @MaxLength(100)
  busca?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  tag?: string;
}
