package com.nextune.estatistica.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.UUID;

/** Um clique que vira estatística para o artista (ver V10__premium_e_eventos.sql). */
@Entity
@Table(name = "evento")
public class EventoModel {

    /** PERFIL = foi da música para o perfil do artista ("conversão"). */
    public static final Set<String> TIPOS = Set.of("PERFIL", "MUSICA_COMPLETA", "SPOTIFY", "YOUTUBE", "INSTAGRAM");

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.BINARY)
    private UUID id;

    @JdbcTypeCode(SqlTypes.BINARY)
    @Column(name = "artista_id", nullable = false, updatable = false)
    private UUID artistaId;

    @JdbcTypeCode(SqlTypes.BINARY)
    @Column(name = "post_id", updatable = false)
    private UUID postId;

    @JdbcTypeCode(SqlTypes.BINARY)
    @Column(name = "usuario_id", nullable = false, updatable = false)
    private UUID usuarioId;

    @Column(nullable = false, length = 30, updatable = false)
    private String tipo;

    @Column(name = "data_evento", nullable = false, updatable = false)
    private LocalDateTime dataEvento;

    protected EventoModel() {}

    public EventoModel(UUID artistaId, UUID postId, UUID usuarioId, String tipo) {
        this.artistaId = artistaId;
        this.postId = postId;
        this.usuarioId = usuarioId;
        this.tipo = tipo;
        this.dataEvento = LocalDateTime.now();
    }

    public UUID getId() { return id; }
    public String getTipo() { return tipo; }
}
