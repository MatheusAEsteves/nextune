package com.nextune.usuario.repository;

import com.nextune.usuario.entity.UsuarioModel;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UsuarioRepository extends JpaRepository<UsuarioModel, UUID> {
    Optional<UsuarioModel> findByEmail(String email);
    boolean existsByEmail(String email);

    /** Busca de pessoas para adicionar como amigo: parte do nome ou o e-mail exato. */
    @Query("""
            select u from UsuarioModel u
            where u.id <> :eu
              and (lower(u.nome) like lower(concat('%', :texto, '%')) or lower(u.email) = lower(:texto))
            order by u.nome
            """)
    List<UsuarioModel> buscar(@Param("eu") UUID eu, @Param("texto") String texto, Pageable pageable);
}
