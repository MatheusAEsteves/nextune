-- Amizade entre usuários (qualquer usuário, artista ou não).
-- Um pedido nasce com aceita = FALSE; quando o outro aceita vira TRUE. Recusar/desfazer apaga a linha.
CREATE TABLE IF NOT EXISTS amizade (
  id BINARY(16) NOT NULL,
  solicitante_id BINARY(16) NOT NULL,
  destinatario_id BINARY(16) NOT NULL,
  aceita BOOLEAN NOT NULL DEFAULT FALSE,
  data_criacao DATETIME NOT NULL,

  PRIMARY KEY (id),
  UNIQUE INDEX amizade_par_UNIQUE (solicitante_id, destinatario_id),
  INDEX fk_amizade_destinatario_idx (destinatario_id),

  CONSTRAINT fk_amizade_solicitante
    FOREIGN KEY (solicitante_id)
    REFERENCES usuario (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,

  CONSTRAINT fk_amizade_destinatario
    FOREIGN KEY (destinatario_id)
    REFERENCES usuario (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);
