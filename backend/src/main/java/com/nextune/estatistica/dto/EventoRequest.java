package com.nextune.estatistica.dto;

import jakarta.validation.constraints.NotBlank;

import java.util.UUID;

/** Clique para estatística: informe postId (PERFIL, MUSICA_COMPLETA) ou artistaId (SPOTIFY, YOUTUBE, INSTAGRAM). */
public record EventoRequest(@NotBlank String tipo, UUID postId, UUID artistaId) {}
