package com.nextune.amizade.service;

import com.nextune.amizade.dto.AmigoResponse;
import com.nextune.amizade.dto.CurtidaDeAmigoResponse;
import com.nextune.amizade.entity.AmizadeModel;
import com.nextune.amizade.repository.AmizadeRepository;
import com.nextune.common.web.PaginaResponse;
import com.nextune.feed.service.InteracaoService;
import com.nextune.post.dto.PostResponse;
import com.nextune.usuario.entity.UsuarioModel;
import com.nextune.usuario.repository.UsuarioRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class AmizadeService {

    public static final String NENHUM = "NENHUM";
    public static final String PEDIDO_ENVIADO = "PEDIDO_ENVIADO";
    public static final String PEDIDO_RECEBIDO = "PEDIDO_RECEBIDO";
    public static final String AMIGOS = "AMIGOS";

    private final AmizadeRepository amizadeRepository;
    private final UsuarioRepository usuarioRepository;
    private final InteracaoService interacaoService;

    public AmizadeService(AmizadeRepository amizadeRepository,
                          UsuarioRepository usuarioRepository,
                          InteracaoService interacaoService) {
        this.amizadeRepository = amizadeRepository;
        this.usuarioRepository = usuarioRepository;
        this.interacaoService = interacaoService;
    }

    @Transactional(readOnly = true)
    public List<AmigoResponse> listarAmigos(UUID eu) {
        return amizadeRepository.amizadesDe(eu).stream()
                .map(a -> resposta(a.outro(eu), AMIGOS))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AmigoResponse> pedidosRecebidos(UUID eu) {
        return amizadeRepository.findByDestinatarioIdAndAceitaFalseOrderByDataCriacaoDesc(eu).stream()
                .map(a -> resposta(a.getSolicitante(), PEDIDO_RECEBIDO))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AmigoResponse> pedidosEnviados(UUID eu) {
        return amizadeRepository.findBySolicitanteIdAndAceitaFalseOrderByDataCriacaoDesc(eu).stream()
                .map(a -> resposta(a.getDestinatario(), PEDIDO_ENVIADO))
                .toList();
    }

    /** Pessoas pelo nome (parte) ou e-mail (exato). Menos de 2 letras não busca. */
    @Transactional(readOnly = true)
    public List<AmigoResponse> buscar(UUID eu, String texto) {
        String t = texto == null ? "" : texto.trim();
        if (t.length() < 2) {
            return List.of();
        }
        return usuarioRepository.buscar(eu, t, PageRequest.of(0, 20)).stream()
                .map(u -> resposta(u, status(eu, u.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public AmigoResponse ver(UUID eu, UUID outroId) {
        return resposta(buscarUsuario(outroId), status(eu, outroId));
    }

    /** Envia o pedido. Se o outro já tinha pedido para mim, aceita. Repetir não dá erro. */
    @Transactional
    public AmigoResponse adicionar(UUID eu, UUID outroId) {
        if (eu.equals(outroId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Você não pode adicionar a si mesmo");
        }
        UsuarioModel outro = buscarUsuario(outroId);
        Optional<AmizadeModel> existente = amizadeRepository.entre(eu, outroId);
        if (existente.isEmpty()) {
            amizadeRepository.save(new AmizadeModel(buscarUsuario(eu), outro));
            return resposta(outro, PEDIDO_ENVIADO);
        }
        AmizadeModel amizade = existente.get();
        if (!amizade.isAceita() && amizade.getDestinatario().getId().equals(eu)) {
            amizade.aceitar();
        }
        return resposta(outro, status(amizade, eu));
    }

    /** Desfaz a amizade, cancela o pedido enviado ou recusa o recebido. */
    @Transactional
    public void remover(UUID eu, UUID outroId) {
        amizadeRepository.entre(eu, outroId).ifPresent(amizadeRepository::delete);
    }

    /** Músicas que o amigo curtiu. Só para amigos confirmados. */
    @Transactional(readOnly = true)
    public PaginaResponse<PostResponse> curtidasDoAmigo(UUID eu, UUID amigoId, int pagina, int tamanho) {
        if (!AMIGOS.equals(status(eu, amigoId))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vocês precisam ser amigos para ver as curtidas");
        }
        return interacaoService.listarCurtidas(amigoId, pagina, tamanho);
    }

    /** "Fulano curtiu": quais amigos curtiram cada um desses posts. */
    @Transactional(readOnly = true)
    public List<CurtidaDeAmigoResponse> amigosQueCurtiram(UUID eu, List<UUID> postIds) {
        if (postIds.isEmpty()) {
            return List.of();
        }
        List<UUID> amigos = amizadeRepository.amizadesDe(eu).stream().map(a -> a.outro(eu).getId()).toList();
        if (amigos.isEmpty()) {
            return List.of();
        }
        return amizadeRepository.curtidasDeAmigos(postIds, amigos);
    }

    private String status(UUID eu, UUID outroId) {
        return amizadeRepository.entre(eu, outroId).map(a -> status(a, eu)).orElse(NENHUM);
    }

    private static String status(AmizadeModel a, UUID eu) {
        if (a.isAceita()) {
            return AMIGOS;
        }
        return a.getSolicitante().getId().equals(eu) ? PEDIDO_ENVIADO : PEDIDO_RECEBIDO;
    }

    private static AmigoResponse resposta(UsuarioModel u, String status) {
        return new AmigoResponse(u.getId(), u.getNome(), u.getFotoPerfil(), u.getBio(), status);
    }

    private UsuarioModel buscarUsuario(UUID id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }
}
