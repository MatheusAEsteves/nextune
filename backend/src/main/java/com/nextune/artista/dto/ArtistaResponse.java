package com.nextune.artista.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record ArtistaResponse(
        UUID id,
        UUID usuarioId,
        String nomeArtistico,
        String instagramUrl,
        String spotifyUrl,
        String youtubeUrl,
        String fotoPerfil,   // foto e capa vêm do usuário dono do perfil de artista
        String capaPerfil,
        boolean premium,
        LocalDateTime premiumDesde) {}
