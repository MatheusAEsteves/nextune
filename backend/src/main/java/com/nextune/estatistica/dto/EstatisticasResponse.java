package com.nextune.estatistica.dto;

import java.util.List;
import java.util.UUID;

/** Painel de estatísticas do artista Premium. */
public record EstatisticasResponse(
        Totais totais,
        List<Musica> musicas,
        List<Dia> ultimosDias) {

    public record Totais(
            long visualizacoes,
            long curtidas,
            long salvos,
            long pulos,
            long comentarios,
            double mediaSegundosOuvidos,
            long visitasAoPerfil,        // foram da música para o perfil do artista
            double taxaDeConversao,      // visitasAoPerfil / visualizacoes (0 a 1)
            long cliquesMusicaCompleta,
            long cliquesSpotify,
            long cliquesYoutube,
            long cliquesInstagram,
            long seguidores) {}

    public record Musica(
            UUID id,
            String titulo,
            String capa,
            long visualizacoes,
            long curtidas,
            long salvos,
            long pulos,
            double mediaSegundosOuvidos,
            long comentarios,
            long visitasAoPerfil,
            long cliquesMusicaCompleta) {}

    /** dia = yyyy-mm-dd */
    public record Dia(String dia, long visualizacoes) {}
}
