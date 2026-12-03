package com.nextune.amizade.dto;

import java.util.UUID;

/** "Fulano curtiu": um amigo que curtiu um post. */
public record CurtidaDeAmigoResponse(
        UUID postId,
        UUID usuarioId,
        String nome,
        String fotoPerfil) {}
