import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BancoModule } from './banco/banco.module.js';
import { ReceitasModule } from './receitas/receitas.module.js';
import { SaudeController } from './saude.controller.js';

@Module({
  imports: [
    // Lê o arquivo .env (DATABASE_URL, PORT...)
    ConfigModule.forRoot({ isGlobal: true }),
    BancoModule,
    ReceitasModule,
  ],
  controllers: [SaudeController],
})
export class AppModule {}
