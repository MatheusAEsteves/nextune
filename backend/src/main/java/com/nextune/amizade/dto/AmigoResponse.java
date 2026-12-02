package com.nextune.amizade.dto;

import java.util.UUID;

/**
 * Um usuário visto pelo logado, com a situação da amizade:
 * NENHUM, PEDIDO_ENVIADO (eu pedi), PEDIDO_RECEBIDO (ele pediu) ou AMIGOS.
 */
public record AmigoResponse(
        UUID id,
        String nome,
        String fotoPerfil,
        String bio,
        String status) {}
