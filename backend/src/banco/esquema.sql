-- Tabela única de receitas. As listas (ingredientes, passos...) ficam em JSONB,
-- porque sempre são lidas junto com a receita e nunca consultadas separadamente.
CREATE TABLE IF NOT EXISTS receitas (
  id                   TEXT PRIMARY KEY,
  nome                 TEXT NOT NULL,
  ciclo                TEXT,
  categoria            TEXT NOT NULL,
  grupos_ingredientes  JSONB NOT NULL DEFAULT '[]',
  passos               JSONB NOT NULL DEFAULT '[]',
  observacoes          JSONB NOT NULL DEFAULT '[]',
  maquina              JSONB NOT NULL DEFAULT '{}',
  tags                 TEXT[] NOT NULL DEFAULT '{}',
  pagina               INTEGER,
  ordem                INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS receitas_categoria_idx ON receitas (categoria);
CREATE INDEX IF NOT EXISTS receitas_tags_idx ON receitas USING GIN (tags);
