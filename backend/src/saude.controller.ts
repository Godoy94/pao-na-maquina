import { Controller, Get } from '@nestjs/common';

/** Endpoint simples para saber se a API está no ar. */
@Controller('saude')
export class SaudeController {
  @Get()
  verificar() {
    return { status: 'ok' };
  }
}
