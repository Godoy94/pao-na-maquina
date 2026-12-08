import { Global, Module } from '@nestjs/common';
import { Pool } from 'pg';

export const PG_POOL = 'PG_POOL';

/**
 * Conexão com o Postgres.
 * A URL vem da variável de ambiente DATABASE_URL (veja .env.example).
 */
@Global()
@Module({
  providers: [
    {
      provide: PG_POOL,
      useFactory: () =>
        new Pool({
          connectionString:
            process.env.DATABASE_URL ?? 'postgres://pao:pao@localhost:5432/pao_na_maquina',
        }),
    },
  ],
  exports: [PG_POOL],
})
export class BancoModule {}
