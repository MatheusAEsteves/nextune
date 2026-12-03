package com.nextune.post.repository;

import com.nextune.post.entity.PostModel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface PostRepository extends JpaRepository<PostModel, UUID> {
    Page<PostModel> findByArtistaIdOrderByDataPublicacaoDesc(UUID artistaId, Pageable pageable);

    /**
     * Posts dos gêneros que o usuário pontuou (maior pontuação primeiro; artista Premium vale 1,5x), sem repetir o que ele já
     * viu e sem os posts do próprio usuário. "excluidos" NUNCA pode ser vazio (NOT IN () é erro de SQL):
     * o FeedService sempre inclui um UUID nulo como sentinela.
     */
    @Query(value = """
        SELECT p.*
        FROM post p
        JOIN artista ar ON ar.id = p.artista_id
        JOIN post_has_genero pg ON pg.post_id = p.id
        JOIN preferencia_usuario pu
             ON pu.genero_id = pg.genero_id AND pu.usuario_id = :usuarioId
        WHERE pu.pontuacao > 0
          AND NOT EXISTS (
              SELECT 1 FROM interacao i
              WHERE i.post_id = p.id AND i.usuario_id = :usuarioId)
          AND p.artista_id NOT IN (
              SELECT a.id FROM artista a WHERE a.usuario_id = :usuarioId)
          AND p.id NOT IN (:excluidos)
        GROUP BY p.id
        ORDER BY MAX(pu.pontuacao) * IF(MAX(ar.premium), 1.5, 1) DESC, RAND()
        LIMIT :limite
        """, nativeQuery = true)
    List<PostModel> findRecomendados(@Param("usuarioId") UUID usuarioId,
                                     @Param("excluidos") Collection<UUID> excluidos,
                                     @Param("limite") int limite);

    /** Fallback aleatório (usuário novo ou poucas recomendações), com mais chance para artista Premium. "excluidos" também não pode ser vazio. */
    @Query(value = """
        SELECT p.*
        FROM post p
        JOIN artista ar ON ar.id = p.artista_id
        WHERE NOT EXISTS (
              SELECT 1 FROM interacao i
              WHERE i.post_id = p.id AND i.usuario_id = :usuarioId)
          AND p.artista_id NOT IN (
              SELECT a.id FROM artista a WHERE a.usuario_id = :usuarioId)
          AND p.id NOT IN (:excluidos)
        ORDER BY RAND() * IF(ar.premium, 2, 1) DESC
        LIMIT :limite
        """, nativeQuery = true)
    List<PostModel> findAleatorios(@Param("usuarioId") UUID usuarioId,
                                   @Param("excluidos") Collection<UUID> excluidos,
                                   @Param("limite") int limite);

    // ---------- abas do feed: mostram também músicas já vistas, mas nunca as do próprio usuário ----------

    /** Em alta: mais curtidas primeiro; no empate, a mais nova. */
    @Query(value = """
        SELECT p.*
        FROM post p
        LEFT JOIN interacao i ON i.post_id = p.id AND i.curtido = TRUE
        WHERE p.id NOT IN (:excluidos)
          AND p.artista_id NOT IN (
              SELECT a.id FROM artista a WHERE a.usuario_id = :usuarioId)
        GROUP BY p.id
        ORDER BY COUNT(i.post_id) DESC, p.data_publicacao DESC
        LIMIT :limite
        """, nativeQuery = true)
    List<PostModel> findEmAlta(@Param("usuarioId") UUID usuarioId,
                               @Param("excluidos") Collection<UUID> excluidos,
                               @Param("limite") int limite);

    /** Recentes: as últimas músicas publicadas. */
    @Query(value = """
        SELECT p.*
        FROM post p
        WHERE p.id NOT IN (:excluidos)
          AND p.artista_id NOT IN (
              SELECT a.id FROM artista a WHERE a.usuario_id = :usuarioId)
        ORDER BY p.data_publicacao DESC
        LIMIT :limite
        """, nativeQuery = true)
    List<PostModel> findRecentes(@Param("usuarioId") UUID usuarioId,
                                 @Param("excluidos") Collection<UUID> excluidos,
                                 @Param("limite") int limite);

    /** Inscrições: músicas dos artistas que o usuário segue, das mais novas para as mais antigas. */
    @Query(value = """
        SELECT p.*
        FROM post p
        JOIN seguidor s ON s.artista_id = p.artista_id AND s.usuario_id = :usuarioId
        WHERE p.id NOT IN (:excluidos)
        ORDER BY p.data_publicacao DESC
        LIMIT :limite
        """, nativeQuery = true)
    List<PostModel> findDeArtistasSeguidos(@Param("usuarioId") UUID usuarioId,
                                           @Param("excluidos") Collection<UUID> excluidos,
                                           @Param("limite") int limite);

    /**
     * Para você sem novidades: músicas que o usuário JÁ viu, primeiro as que ele não pulou, em ordem aleatória.
     * Assim o feed nunca fica vazio enquanto existir música de outros artistas. "excluidos" não pode ser vazio.
     */
    @Query(value = """
        SELECT p.*
        FROM post p
        JOIN interacao i ON i.post_id = p.id AND i.usuario_id = :usuarioId
        WHERE p.id NOT IN (:excluidos)
          AND p.artista_id NOT IN (
              SELECT a.id FROM artista a WHERE a.usuario_id = :usuarioId)
        ORDER BY i.pulou ASC, RAND()
        LIMIT :limite
        """, nativeQuery = true)
    List<PostModel> findJaVistos(@Param("usuarioId") UUID usuarioId,
                                 @Param("excluidos") Collection<UUID> excluidos,
                                 @Param("limite") int limite);
}
