package com.nextune.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Roda antes do login HTTP Basic: se o e-mail estiver bloqueado, nem tenta a senha e devolve 429.
 * Depois da requisição, se o login deu certo (não foi 401), zera os erros daquele e-mail.
 * (As falhas são contadas no AuthenticationEntryPoint, configurado em SecurityConfig.)
 */
public class BloqueioLoginFilter extends OncePerRequestFilter {

    private final BloqueioLogin bloqueio;

    public BloqueioLoginFilter(BloqueioLogin bloqueio) {
        this.bloqueio = bloqueio;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String email = BloqueioLogin.emailDoCabecalho(request);
        if (email == null) {
            chain.doFilter(request, response);
            return;
        }

        long segundos = bloqueio.segundosBloqueado(email);
        if (segundos > 0) {
            BloqueioLogin.responderBloqueado(response, segundos);
            return;
        }

        chain.doFilter(request, response);
        if (response.getStatus() != HttpServletResponse.SC_UNAUTHORIZED && response.getStatus() != 429) {
            bloqueio.registrarSucesso(email);
        }
    }
}
