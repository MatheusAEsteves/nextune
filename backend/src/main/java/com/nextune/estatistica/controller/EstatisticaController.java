package com.nextune.estatistica.controller;

import com.nextune.common.security.UsuarioLogado;
import com.nextune.estatistica.dto.EstatisticasResponse;
import com.nextune.estatistica.dto.EventoRequest;
import com.nextune.estatistica.service.EstatisticaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class EstatisticaController {

    private final EstatisticaService estatisticaService;
    private final UsuarioLogado usuarioLogado;

    public EstatisticaController(EstatisticaService estatisticaService, UsuarioLogado usuarioLogado) {
        this.estatisticaService = estatisticaService;
        this.usuarioLogado = usuarioLogado;
    }

    /** Registra um clique (ir ao perfil, música completa, Spotify, YouTube, Instagram). */
    @PostMapping("/eventos")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void registrar(@Valid @RequestBody EventoRequest req) {
        estatisticaService.registrar(usuarioLogado.id(), req);
    }

    /** Estatísticas detalhadas do artista logado (só Premium). */
    @GetMapping("/artistas/me/estatisticas")
    public EstatisticasResponse minhas() {
        return estatisticaService.doArtista(usuarioLogado.id());
    }
}
