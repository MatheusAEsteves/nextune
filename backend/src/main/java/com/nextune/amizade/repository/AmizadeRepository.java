package com.nextune.amizade.repository;

import com.nextune.amizade.dto.CurtidaDeAmigoResponse;
import com.nextune.amizade.entity.AmizadeModel;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AmizadeRepository extends JpaRepository<AmizadeModel, UUID> {

    /** Pedido ou amizade entre os dois, em qualquer direção. */
    @Query("""
            select a from AmizadeModel a
            where (a.solicitante.id = :x and a.destinatario.id = :y)
               or (a.solicitante.id = :y and a.destinatario.id = :x)
            """)
    Optional<AmizadeModel> entre(@Param("x") UUID x, @Param("y") UUID y);

    @Query("""
            select a from AmizadeModel a join fetch a.solicitante join fetch a.destinatario
            where a.aceita = true and (a.solicitante.id = :usuarioId or a.destinatario.id = :usuarioId)
            order by a.dataCriacao desc
            """)
    List<AmizadeModel> amizadesDe(@Param("usuarioId") UUID usuarioId);

    @EntityGraph(attributePaths = "solicitante")
    List<AmizadeModel> findByDestinatarioIdAndAceitaFalseOrderByDataCriacaoDesc(UUID destinatarioId);

    @EntityGraph(attributePaths = "destinatario")
    List<AmizadeModel> findBySolicitanteIdAndAceitaFalseOrderByDataCriacaoDesc(UUID solicitanteId);

    /** Quais desses amigos curtiram quais desses posts (mais recentes primeiro). */
    @Query("""
            select new com.nextune.amizade.dto.CurtidaDeAmigoResponse(i.id.postId, u.id, u.nome, u.fotoPerfil)
            from InteracaoModel i, UsuarioModel u
            where u.id = i.id.usuarioId and i.curtido = true
              and i.id.postId in :postIds and i.id.usuarioId in :amigoIds
            order by i.dataAtualizacao desc
            """)
    List<CurtidaDeAmigoResponse> curtidasDeAmigos(@Param("postIds") Collection<UUID> postIds,
                                                  @Param("amigoIds") Collection<UUID> amigoIds);
}
