package com.nextune.amizade.controller;

import com.nextune.amizade.dto.AmigoResponse;
import com.nextune.amizade.dto.CurtidaDeAmigoResponse;
import com.nextune.amizade.service.AmizadeService;
import com.nextune.common.security.UsuarioLogado;
import com.nextune.common.web.PaginaResponse;
import com.nextune.post.dto.PostResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/** Amigos: qualquer usuário pode adicionar qualquer outro (artista ou não). */
@RestController
@RequestMapping("/amigos")
public class AmizadeController {

    private final AmizadeService amizadeService;
    private final UsuarioLogado usuarioLogado;

    public AmizadeController(AmizadeService amizadeService, UsuarioLogado usuarioLogado) {
        this.amizadeService = amizadeService;
        this.usuarioLogado = usuarioLogado;
    }

    /** Meus amigos (amizades aceitas). */
    @GetMapping
    public List<AmigoResponse> amigos() {
        return amizadeService.listarAmigos(usuarioLogado.id());
    }

    /** Pedidos que recebi e ainda não respondi. */
    @GetMapping("/pedidos")
    public List<AmigoResponse> pedidos() {
        return amizadeService.pedidosRecebidos(usuarioLogado.id());
    }

    /** Pedidos que enviei e o outro ainda não aceitou. */
    @GetMapping("/enviados")
    public List<AmigoResponse> enviados() {
        return amizadeService.pedidosEnviados(usuarioLogado.id());
    }

    /** Busca pessoas por parte do nome ou pelo e-mail exato (mínimo 2 letras). */
    @GetMapping("/buscar")
    public List<AmigoResponse> buscar(@RequestParam(defaultValue = "") String q) {
        return amizadeService.buscar(usuarioLogado.id(), q);
    }

    /** Para cada post informado, os amigos que o curtiram ("Fulano curtiu"). */
    @GetMapping("/curtiram")
    public List<CurtidaDeAmigoResponse> curtiram(@RequestParam(defaultValue = "") List<UUID> posts) {
        return amizadeService.amigosQueCurtiram(usuarioLogado.id(), posts);
    }

    /** Situação da amizade com um usuário. */
    @GetMapping("/{usuarioId}")
    public AmigoResponse ver(@PathVariable UUID usuarioId) {
        return amizadeService.ver(usuarioLogado.id(), usuarioId);
    }

    /** Envia pedido de amizade (ou aceita, se ele já tinha pedido). */
    @PutMapping("/{usuarioId}")
    public AmigoResponse adicionar(@PathVariable UUID usuarioId) {
        return amizadeService.adicionar(usuarioLogado.id(), usuarioId);
    }

    /** Desfaz a amizade, cancela o pedido enviado ou recusa o recebido. */
    @DeleteMapping("/{usuarioId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable UUID usuarioId) {
        amizadeService.remover(usuarioLogado.id(), usuarioId);
    }

    /** Músicas que o amigo curtiu (só para amigos). */
    @GetMapping("/{usuarioId}/curtidas")
    public PaginaResponse<PostResponse> curtidas(@PathVariable UUID usuarioId,
                                                 @RequestParam(defaultValue = "0") int pagina,
                                                 @RequestParam(defaultValue = "20") int tamanho) {
        return amizadeService.curtidasDoAmigo(usuarioLogado.id(), usuarioId, pagina, tamanho);
    }
}
