package com.nextune.artista.entity;

import com.nextune.usuario.entity.UsuarioModel;
import jakarta.persistence.*;
import org.hibernate.annotations.BatchSize;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "artista")
@BatchSize(size = 50)
public class ArtistaModel {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.BINARY)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false, unique = true, updatable = false)
    private UsuarioModel usuario;

    @Column(name = "nome_artistico", nullable = false, length = 100)
    private String nomeArtistico;

    @Column(name = "instagram_url", length = 255)
    private String instagramUrl;

    @Column(name = "spotify_url", length = 255)
    private String spotifyUrl;

    @Column(name = "youtube_url", length = 255)
    private String youtubeUrl;

    /** Plano Premium (demonstração, sem cobrança): selo, mais recomendação e estatísticas detalhadas. */
    @Column(nullable = false)
    private boolean premium = false;

    @Column(name = "premium_desde")
    private LocalDateTime premiumDesde;

    protected ArtistaModel() {}

    public ArtistaModel(UsuarioModel usuario, String nomeArtistico,
                        String instagramUrl, String spotifyUrl, String youtubeUrl) {
        this.usuario = usuario;
        this.nomeArtistico = nomeArtistico;
        this.instagramUrl = instagramUrl;
        this.spotifyUrl = spotifyUrl;
        this.youtubeUrl = youtubeUrl;
    }

    public UUID getId() { return id; }
    public UsuarioModel getUsuario() { return usuario; }
    public String getNomeArtistico() { return nomeArtistico; }
    public String getInstagramUrl() { return instagramUrl; }
    public String getSpotifyUrl() { return spotifyUrl; }
    public String getYoutubeUrl() { return youtubeUrl; }

    public void setNomeArtistico(String nomeArtistico) { this.nomeArtistico = nomeArtistico; }
    public void setInstagramUrl(String instagramUrl) { this.instagramUrl = instagramUrl; }
    public void setSpotifyUrl(String spotifyUrl) { this.spotifyUrl = spotifyUrl; }
    public void setYoutubeUrl(String youtubeUrl) { this.youtubeUrl = youtubeUrl; }

    public boolean isPremium() { return premium; }
    public LocalDateTime getPremiumDesde() { return premiumDesde; }

    public void assinarPremium() {
        if (!premium) {
            premium = true;
            premiumDesde = LocalDateTime.now();
        }
    }

    public void cancelarPremium() {
        premium = false;
        premiumDesde = null;
    }

}