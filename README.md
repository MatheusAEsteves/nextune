# Nextune

Plataforma web de descoberta e divulgação de **artistas independentes**. É uma mistura de TikTok com Spotify: em vez
de vídeos curtos, o feed mostra **trechos de músicas**, um por vez. Curtiu? Salve, siga o artista e ouça a versão
completa no Spotify, YouTube ou onde ela estiver.

## O que dá para fazer

**Ouvintes**
- **Feed vertical** estilo TikTok: um trecho por tela, toca sozinho, com abas **Para você** (recomendação pelos
  gêneros favoritos), **Em alta**, **Inscrições** (artistas que você segue) e **Recentes**.
- Curtir (inclusive com toque duplo), salvar, comentar, seguir o artista, abrir a música completa e denunciar.
- **Curtidas** e **Salvos** em listas no estilo Spotify.
- **Amigos**: buscar pessoas, enviar e aceitar pedidos, ver as músicas que os amigos curtiram e o selo
  "Ana curtiu" nas músicas do feed.
- Perfil com foto, **capa de fundo**, bio e gêneros favoritos.

**Artistas**
- Estúdio para publicar trechos (áudio + capa + gêneros + link da música completa) e editar as músicas.
- Página pública do artista com as músicas, seguidores e links (Instagram, Spotify, YouTube).
- **Nextune Premium** (R$ 4,99/mês, **só demonstração, nada é cobrado**): selo de verificado, mais peso na
  recomendação e **estatísticas detalhadas** (visualizações, tempo ouvido, curtidas, pulos, visitas ao perfil vindas
  das músicas, cliques no Spotify/YouTube/Instagram, números por música e gráfico dos últimos 14 dias).
  A cada 10 músicas o feed mostra um anúncio do Premium.

**Administração**
- Fila de denúncias de músicas e artistas.

**Segurança**
- Login com HTTP Basic; a sessão sobrevive ao F5 (fica na aba até sair ou fechar).
- 5 senhas erradas seguidas em 1 minuto travam o login daquele e-mail por 30 segundos.

## Tecnologias

| Parte | Stack |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Security (HTTP Basic), Spring Data JPA, Flyway |
| Banco | MySQL 8 |
| Frontend | Angular 22 (componentes standalone, signals) |

## Como rodar

### 1. Banco (MySQL)

O jeito mais simples é com Docker:

```bash
docker run -d --name nextune-mysql -p 3306:3306 \
  -e MYSQL_ALLOW_EMPTY_PASSWORD=yes -e MYSQL_DATABASE=nextune mysql:8.4
```

As tabelas são criadas sozinhas pelo Flyway quando o backend sobe.
Outro banco/usuário? Use as variáveis `DB_URL`, `DB_USER` e `DB_PASSWORD`.

### 2. Backend (porta 8080)

```bash
cd backend
./mvnw spring-boot:run        # no Windows: mvnw.cmd spring-boot:run
```

Precisa de Java 21. Os arquivos enviados (áudios, capas, fotos) ficam em `backend/uploads`.

### 3. Frontend (porta 4200)

```bash
cd frontend
npm install
npx ng serve
```

Abra <http://localhost:4200>.

### 4. Dados de demonstração (opcional, recomendado)

Com o backend rodando:

```bash
node seed/seed.mjs
```

Cria 14 artistas com 50 músicas reais (trechos de faixas do Kevin MacLeod, licença CC BY 4.0), ouvintes, curtidas,
comentários, seguidores, amizades, artistas Premium e cliques para as estatísticas. Pode rodar mais de uma vez.
Detalhes em [`seed/README.md`](seed/README.md).

**Contas de teste** (senha `12345678`):

| Conta | Para ver |
|---|---|
| `ana@nextune.com` | ouvinte com amigos, curtidas e salvos |
| `luna@nextune.com` | artista **Premium** com estatísticas |
| `kaio@nextune.com` | artista sem Premium (para testar a assinatura) |

Para ter um **admin**, troque a role de um usuário no banco:
`UPDATE usuario SET role = 'ADMIN' WHERE email = 'seu@email.com';`

## Estrutura

```
backend/   API REST (Spring Boot). Contrato de todas as rotas em backend/API.md
frontend/  App Angular (features/ = telas, shared/ = componentes, core/ = serviços e modelos)
seed/      Script de dados de demonstração, com áudios, capas e fotos
```

## Como contribuir

Cada implementação nasce numa **branch própria** a partir de `development`, e a PR é aberta **para `development`**.

## Créditos

Músicas de demonstração: Kevin MacLeod ([incompetech.com](https://incompetech.com)), licença
[Creative Commons BY 4.0](https://creativecommons.org/licenses/by/4.0/). Os artistas e ouvintes do seed são fictícios.
