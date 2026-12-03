package com.nextune.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * Trava o login por alguns segundos depois de várias senhas erradas seguidas.
 * Regra: 5 erros para o mesmo e-mail em até 1 minuto = 30 segundos bloqueado. Acertar a senha zera a contagem.
 * Fica só em memória (reiniciar o backend zera tudo), o que basta para o projeto.
 */
@Component
public class BloqueioLogin {

    public static final int MAX_TENTATIVAS = 5;
    private static final Duration JANELA = Duration.ofMinutes(1);
    private static final Duration BLOQUEIO = Duration.ofSeconds(30);

    private record Estado(int falhas, Instant primeiraFalha, Instant bloqueadoAte) {}

    private final Map<String, Estado> estados = new ConcurrentHashMap<>();

    /** Quantos segundos ainda faltam para desbloquear (0 = liberado). */
    public long segundosBloqueado(String email) {
        Estado estado = estados.get(chave(email));
        if (estado == null || estado.bloqueadoAte() == null) {
            return 0;
        }
        long ms = Duration.between(Instant.now(), estado.bloqueadoAte()).toMillis();
        return ms > 0 ? (ms + 999) / 1000 : 0;
    }

    public void registrarFalha(String email) {
        Instant agora = Instant.now();
        estados.compute(chave(email), (k, atual) -> {
            // começa uma contagem nova se não havia erros, se a janela de 1 minuto passou ou se o bloqueio já acabou
            if (atual == null || atual.primeiraFalha().plus(JANELA).isBefore(agora)
                    || (atual.bloqueadoAte() != null && atual.bloqueadoAte().isBefore(agora))) {
                return new Estado(1, agora, null);
            }
            int falhas = atual.falhas() + 1;
            return new Estado(falhas, atual.primeiraFalha(), falhas >= MAX_TENTATIVAS ? agora.plus(BLOQUEIO) : null);
        });
    }

    public void registrarSucesso(String email) {
        estados.remove(chave(email));
    }

    /** E-mail do cabeçalho "Authorization: Basic ..." (null se não houver). */
    public static String emailDoCabecalho(HttpServletRequest request) {
        String cabecalho = request.getHeader("Authorization");
        if (cabecalho == null || !cabecalho.regionMatches(true, 0, "Basic ", 0, 6)) {
            return null;
        }
        try {
            String texto = new String(Base64.getDecoder().decode(cabecalho.substring(6).trim()), StandardCharsets.UTF_8);
            int doisPontos = texto.indexOf(':');
            return doisPontos > 0 ? texto.substring(0, doisPontos) : null;
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    /** Responde 429 no mesmo formato de erro da API; "campos.segundos" diz quanto falta. */
    public static void responderBloqueado(HttpServletResponse response, long segundos) throws IOException {
        response.setHeader("Retry-After", String.valueOf(segundos));
        responder(response, 429, "Too Many Requests",
                "Muitas tentativas com senha errada. Aguarde " + segundos + " segundos e tente de novo.",
                "{\"segundos\":\"" + segundos + "\"}");
    }

    /** 401 escrito direto na resposta (com sendError o Spring repassaria para /error e contaria a falha duas vezes). */
    public static void responderNaoAutenticado(HttpServletResponse response, String mensagem) throws IOException {
        responder(response, 401, "Unauthorized", mensagem, "{}");
    }

    private static void responder(HttpServletResponse response, int status, String erro, String mensagem, String campos)
            throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("{\"timestamp\":\"" + Instant.now() + "\",\"status\":" + status
                + ",\"erro\":\"" + erro + "\",\"mensagem\":\"" + mensagem + "\",\"campos\":" + campos + "}");
    }

    private static String chave(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
