package com.nextune.estatistica.service;

import com.nextune.artista.entity.ArtistaModel;
import com.nextune.artista.repository.ArtistaRepository;
import com.nextune.estatistica.dto.EstatisticasResponse;
import com.nextune.estatistica.dto.EstatisticasResponse.Dia;
import com.nextune.estatistica.dto.EstatisticasResponse.Musica;
import com.nextune.estatistica.dto.EstatisticasResponse.Totais;
import com.nextune.estatistica.dto.EventoRequest;
import com.nextune.estatistica.entity.EventoModel;
import com.nextune.estatistica.repository.EventoRepository;
import com.nextune.post.entity.PostModel;
import com.nextune.post.repository.PostRepository;
import com.nextune.seguidor.repository.SeguidorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class EstatisticaService {

    private static final int DIAS_DO_GRAFICO = 14;

    private final EventoRepository eventoRepository;
    private final ArtistaRepository artistaRepository;
    private final PostRepository postRepository;
    private final SeguidorRepository seguidorRepository;

    public EstatisticaService(EventoRepository eventoRepository, ArtistaRepository artistaRepository,
                              PostRepository postRepository, SeguidorRepository seguidorRepository) {
        this.eventoRepository = eventoRepository;
        this.artistaRepository = artistaRepository;
        this.postRepository = postRepository;
        this.seguidorRepository = seguidorRepository;
    }

    /** Guarda o clique. Cliques do próprio artista no próprio conteúdo não contam. */
    @Transactional
    public void registrar(UUID usuarioId, EventoRequest req) {
        String tipo = req.tipo().trim().toUpperCase();
        if (!EventoModel.TIPOS.contains(tipo)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tipo de evento inválido: " + req.tipo());
        }
        ArtistaModel artista;
        UUID postId = null;
        if (req.postId() != null) {
            PostModel post = postRepository.findById(req.postId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post não encontrado"));
            artista = post.getArtista();
            postId = post.getId();
        } else if (req.artistaId() != null) {
            artista = artistaRepository.findById(req.artistaId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Artista não encontrado"));
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe postId ou artistaId");
        }
        if (artista.getUsuario().getId().equals(usuarioId)) {
            return;
        }
        eventoRepository.save(new EventoModel(artista.getId(), postId, usuarioId, tipo));
    }

    /** Só para artista Premium (403 para os demais). */
    @Transactional(readOnly = true)
    public EstatisticasResponse doArtista(UUID usuarioId) {
        ArtistaModel artista = artistaRepository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Você ainda não é artista"));
        if (!artista.isPremium()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Estatísticas detalhadas são do plano Premium");
        }

        List<Musica> musicas = new ArrayList<>();
        for (Object[] l : eventoRepository.numerosPorMusica(artista.getId())) {
            musicas.add(new Musica(UUID.fromString((String) l[0]), (String) l[1], (String) l[2],
                    numero(l[3]), numero(l[4]), numero(l[5]), numero(l[6]), decimal(l[7]),
                    numero(l[8]), numero(l[9]), numero(l[10])));
        }

        long visualizacoes = musicas.stream().mapToLong(Musica::visualizacoes).sum();
        long visitas = musicas.stream().mapToLong(Musica::visitasAoPerfil).sum();
        // média geral ponderada pelas visualizações de cada música
        double somaSegundos = musicas.stream().mapToDouble(m -> m.mediaSegundosOuvidos() * m.visualizacoes()).sum();

        Totais totais = new Totais(
                visualizacoes,
                musicas.stream().mapToLong(Musica::curtidas).sum(),
                musicas.stream().mapToLong(Musica::salvos).sum(),
                musicas.stream().mapToLong(Musica::pulos).sum(),
                musicas.stream().mapToLong(Musica::comentarios).sum(),
                visualizacoes == 0 ? 0 : somaSegundos / visualizacoes,
                visitas,
                visualizacoes == 0 ? 0 : (double) visitas / visualizacoes,
                musicas.stream().mapToLong(Musica::cliquesMusicaCompleta).sum(),
                eventoRepository.countByArtistaIdAndTipo(artista.getId(), "SPOTIFY"),
                eventoRepository.countByArtistaIdAndTipo(artista.getId(), "YOUTUBE"),
                eventoRepository.countByArtistaIdAndTipo(artista.getId(), "INSTAGRAM"),
                seguidorRepository.countByArtistaId(artista.getId()));

        return new EstatisticasResponse(totais, musicas, ultimosDias(artista.getId()));
    }

    /** Os últimos 14 dias, incluindo os dias sem nenhuma visualização (valor 0). */
    private List<Dia> ultimosDias(UUID artistaId) {
        LocalDate hoje = LocalDate.now();
        LocalDate inicio = hoje.minusDays(DIAS_DO_GRAFICO - 1);
        Map<String, Long> porDia = new HashMap<>();
        for (Object[] l : eventoRepository.visualizacoesPorDia(artistaId, inicio.atStartOfDay())) {
            porDia.put((String) l[0], numero(l[1]));
        }
        List<Dia> dias = new ArrayList<>();
        for (LocalDate d = inicio; !d.isAfter(hoje); d = d.plusDays(1)) {
            dias.add(new Dia(d.toString(), porDia.getOrDefault(d.toString(), 0L)));
        }
        return dias;
    }

    private static long numero(Object valor) {
        return valor == null ? 0 : ((Number) valor).longValue();
    }

    private static double decimal(Object valor) {
        return valor == null ? 0 : ((Number) valor).doubleValue();
    }
}
