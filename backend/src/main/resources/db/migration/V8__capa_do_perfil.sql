-- Imagem de fundo (capa) do perfil, mostrada atrás da foto na tela de perfil e na página do artista.
ALTER TABLE usuario ADD COLUMN capa_perfil VARCHAR(255) NULL AFTER foto_perfil;
