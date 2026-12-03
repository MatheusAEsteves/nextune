-- Plano Premium do artista (demonstração: assinar não cobra nada).
ALTER TABLE artista
  ADD COLUMN premium BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN premium_desde DATETIME NULL;

-- Cliques que viram estatística para o artista Premium:
-- PERFIL (foi da música para o perfil do artista), MUSICA_COMPLETA, SPOTIFY, YOUTUBE e INSTAGRAM.
-- Visualizações, curtidas, pulos e tempo ouvido já ficam na tabela interacao.
CREATE TABLE IF NOT EXISTS evento (
  id BINARY(16) NOT NULL,
  artista_id BINARY(16) NOT NULL,
  post_id BINARY(16) NULL,
  usuario_id BINARY(16) NOT NULL,
  tipo VARCHAR(30) NOT NULL,
  data_evento DATETIME NOT NULL,

  PRIMARY KEY (id),
  INDEX evento_artista_tipo_idx (artista_id, tipo),
  INDEX evento_post_tipo_idx (post_id, tipo),

  CONSTRAINT fk_evento_artista FOREIGN KEY (artista_id) REFERENCES artista (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_evento_post FOREIGN KEY (post_id) REFERENCES post (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_evento_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE ON UPDATE CASCADE
);
