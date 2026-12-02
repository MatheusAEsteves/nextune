package com.nextune.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.www.BasicAuthenticationFilter;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, BloqueioLogin bloqueio) throws Exception {
        return http
                // usa as origens liberadas em WebConfig (nextune.cors.allowed-origins)
                .cors(Customizer.withDefaults())
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()      // preflight do navegador
                        .requestMatchers(HttpMethod.POST, "/usuarios").permitAll()   // cadastro
                        .requestMatchers(HttpMethod.GET, "/generos").permitAll()
                        .requestMatchers(HttpMethod.GET, "/uploads/**").permitAll()  // <audio> e <img> não enviam o login
                        .requestMatchers("/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated()
                )
                // senha errada: conta a falha e, a partir da 5ª seguida, responde 429 (ver BloqueioLogin)
                .httpBasic(basic -> basic.authenticationEntryPoint((request, response, erro) -> {
                    String email = BloqueioLogin.emailDoCabecalho(request);
                    if (email != null) {
                        bloqueio.registrarFalha(email);
                        long segundos = bloqueio.segundosBloqueado(email);
                        if (segundos > 0) {
                            BloqueioLogin.responderBloqueado(response, segundos);
                            return;
                        }
                    }
                    // sem o WWW-Authenticate quando vem do front (evita o popup de login do navegador)
                    if (!"XMLHttpRequest".equals(request.getHeader("X-Requested-With"))) {
                        response.setHeader("WWW-Authenticate", "Basic realm=\"Nextune\"");
                    }
                    BloqueioLogin.responderNaoAutenticado(response,
                            email != null ? "E-mail ou senha incorretos." : "Faça login para continuar.");
                }))
                .addFilterBefore(new BloqueioLoginFilter(bloqueio), BasicAuthenticationFilter.class)
                .csrf(csrf -> csrf.disable())
                .build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
