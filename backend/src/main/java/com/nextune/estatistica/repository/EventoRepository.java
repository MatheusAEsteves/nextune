package com.nextune.estatistica.repository;

import com.nextune.estatistica.entity.EventoModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface EventoRepository extends JpaRepository<EventoModel, UUID> {

    long countByArtistaIdAndTipo(UUID artistaId, String tipo);

    /**
     * Números de cada música do artista, numa consulta só. Colunas: id (texto), titulo, capa, visualizacoes,
     * curtidas, salvos, pulos, media de segundos ouvidos, comentarios, visitas ao perfil e cliques em "completa".
     * Visualização = alguém viu o card (uma linha em interacao por pessoa).
     */
    @Query(value = """
        SELECT BIN_TO_UUID(p.id), p.titulo, p.capa,
          (SELECT COUNT(*) FROM interacao i WHERE i.post_id = p.id),
          (SELECT COUNT(*) FROM interacao i WHERE i.post_id = p.id AND i.curtido),
          (SELECT COUNT(*) FROM interacao i WHERE i.post_id = p.id AND i.salvo),
          (SELECT COUNT(*) FROM interacao i WHERE i.post_id = p.id AND i.pulou),
          (SELECT COALESCE(AVG(i.segundos_ouvidos), 0) FROM interacao i WHERE i.post_id = p.id),
          (SELECT COUNT(*) FROM comentario c WHERE c.post_id = p.id),
          (SELECT COUNT(*) FROM evento e WHERE e.post_id = p.id AND e.tipo = 'PERFIL'),
          (SELECT COUNT(*) FROM evento e WHERE e.post_id = p.id AND e.tipo = 'MUSICA_COMPLETA')
        FROM post p
        WHERE p.artista_id = :artistaId
        ORDER BY p.data_publicacao DESC
        """, nativeQuery = true)
    List<Object[]> numerosPorMusica(@Param("artistaId") UUID artistaId);

    /** Visualizações por dia desde a data informada. Colunas: dia (texto yyyy-mm-dd), total. */
    @Query(value = """
        SELECT DATE_FORMAT(i.data_criacao, '%Y-%m-%d') AS dia, COUNT(*)
        FROM interacao i JOIN post p ON p.id = i.post_id
        WHERE p.artista_id = :artistaId AND i.data_criacao >= :desde
        GROUP BY dia
        """, nativeQuery = true)
    List<Object[]> visualizacoesPorDia(@Param("artistaId") UUID artistaId, @Param("desde") LocalDateTime desde);
}
