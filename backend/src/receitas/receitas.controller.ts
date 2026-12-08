import { Controller, Get, Param, Query } from '@nestjs/common';
import { ListarReceitasDto } from './listar-receitas.dto.js';
import { ReceitasService } from './receitas.service.js';

@Controller('receitas')
export class ReceitasController {
  constructor(private readonly receitas: ReceitasService) {}

  /** GET /receitas?categoria=paes&busca=banana&tag=sem-gluten */
  @Get()
  listar(@Query() filtros: ListarReceitasDto) {
    return this.receitas.listar(filtros);
  }

  /** GET /receitas/:id */
  @Get(':id')
  buscarPorId(@Param('id') id: string) {
    return this.receitas.buscarPorId(id);
  }
}
