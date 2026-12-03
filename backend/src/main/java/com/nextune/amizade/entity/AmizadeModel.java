package com.nextune.amizade.entity;

import com.nextune.usuario.entity.UsuarioModel;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

/** Pedido de amizade (aceita = false) ou amizade confirmada (aceita = true). */
@Entity
@Table(
        name = "amizade",
        uniqueConstraints = @UniqueConstraint(columnNames = {"solicitante_id", "destinatario_id"})
)
public class AmizadeModel {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.BINARY)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "solicitante_id", nullable = false, updatable = false)
    private UsuarioModel solicitante;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "destinatario_id", nullable = false, updatable = false)
    private UsuarioModel destinatario;

    @Column(nullable = false)
    private boolean aceita = false;

    @Column(name = "data_criacao", nullable = false)
    private LocalDateTime dataCriacao;

    protected AmizadeModel() {}

    public AmizadeModel(UsuarioModel solicitante, UsuarioModel destinatario) {
        this.solicitante = solicitante;
        this.destinatario = destinatario;
        this.dataCriacao = LocalDateTime.now();
    }

    /** O outro lado da amizade, visto por quem tem o id informado. */
    public UsuarioModel outro(UUID usuarioId) {
        return solicitante.getId().equals(usuarioId) ? destinatario : solicitante;
    }

    public void aceitar() {
        this.aceita = true;
        this.dataCriacao = LocalDateTime.now(); // passa a contar como "amigos desde"
    }

    public UUID getId() { return id; }
    public UsuarioModel getSolicitante() { return solicitante; }
    public UsuarioModel getDestinatario() { return destinatario; }
    public boolean isAceita() { return aceita; }
    public LocalDateTime getDataCriacao() { return dataCriacao; }
}
