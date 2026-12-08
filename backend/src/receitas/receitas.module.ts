import { Module } from '@nestjs/common';
import { ReceitasController } from './receitas.controller.js';
import { ReceitasService } from './receitas.service.js';

@Module({
  controllers: [ReceitasController],
  providers: [ReceitasService],
})
export class ReceitasModule {}
