import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Permite que os apps (rodando no celular ou no navegador) chamem a API.
  app.enableCors();

  // Valida e limpa os parâmetros de busca (categoria, busca, tag).
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const porta = Number(process.env.PORT ?? 3000);
  await app.listen(porta, '0.0.0.0');
  console.log(`API do Pão na Máquina rodando em http://localhost:${porta}`);
}
await bootstrap();
