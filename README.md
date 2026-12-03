# Nextune

Plataforma web de **descoberta e divulgação de artistas independentes**, no formato de um "TikTok musical": um feed infinito de trechos de música em que o ouvinte descobre artistas novos e o artista independente ganha visibilidade.

> Projeto desenvolvido no curso da Devs2Blu / SENAI (`devs2blu-plataforma-musical`).

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Como o feed funciona](#como-o-feed-funciona)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Como rodar](#como-rodar)
- [Autenticação e segurança](#autenticação-e-segurança)
- [API](#api)
- [Banco de dados](#banco-de-dados)
- [Arquivos enviados (upload)](#arquivos-enviados-upload)
- [Backend por dentro](#backend-por-dentro)
- [Frontend por dentro](#frontend-por-dentro)
- [Dados de demonstração](#dados-de-demonstração)
- [Testes](#testes)
- [Solução de problemas](#solução-de-problemas)
- [Fluxo de trabalho com Git](#fluxo-de-trabalho-com-git)
- [Limitações conhecidas e roadmap](#limitações-conhecidas-e-roadmap)

## Sobre o projeto

**O problema:** artistas independentes publicam música em várias plataformas e quase ninguém as ouve, enquanto quem quer música nova se perde em catálogos enormes e recomendações repetitivas.

**A solução:** o Nextune mostra **trechos curtos** de músicas de artistas independentes em um feed contínuo. O ouvinte rola de música em música, curte, salva, comenta e segue quem gostou. O artista publica o trecho com capa e o link da música completa (Spotify, YouTube etc.), e o sistema aprende os gêneros preferidos de cada usuário para mostrar músicas parecidas, sem deixar de mostrar novidades.

Existe **uma única conta** por pessoa: qualquer usuário pode ativar o perfil de artista dentro da própria conta.

## Funcionalidades

**Ouvinte**
- Cadastro, login e edição de perfil (nome, bio, foto e **capa de fundo**).
- Onboarding: escolha dos gêneros que curte (pode ser editado depois).
- Feed infinito com áudio tocando automaticamente, em quatro abas: **Para você**, **Em alta**, **Inscrições** e **Recentes**.
- Curtir (inclusive com duplo clique no card), salvar, comentar e abrir a música completa.
- Seguir artistas e ver o perfil público deles.
- Listas de **músicas curtidas** e **salvas**.
- Denunciar músicas e artistas.
- **Amigos** (artistas ou não): buscar pessoas, enviar e aceitar pedidos, ver as músicas que os amigos curtiram e o selo **"Ana curtiu"** nas músicas do feed.
- Número de curtidas e de **comentários** em cada música.

**Artista**
- Ativar o perfil de artista (nome artístico e links do Instagram, Spotify e YouTube).
- Publicar músicas: áudio (trecho), capa, link da música completa e de 1 a 5 gêneros.
- Editar e excluir as próprias músicas e acompanhá-las no estúdio.
- **Nextune Premium** (R$ 4,99/mês, **só demonstração: nada é cobrado**): selo de verificado ao lado do nome, mais peso na recomendação e **estatísticas detalhadas** (visualizações, tempo médio ouvido, curtidas, pulos, visitas ao perfil vindas das músicas, cliques no Spotify, YouTube, Instagram e música completa, números por música e gráfico dos últimos 14 dias). A cada 10 músicas o feed mostra um anúncio do Premium para quem ainda não é.

**Administrador**
- Listar denúncias por status e marcá-las como pendente, analisada ou resolvida.
- Excluir músicas e comentários de qualquer usuário.

## Como o feed funciona

### Aba "Para você" (recomendação)

Cada requisição devolve um lote de músicas **que o usuário ainda não viu** e que **não são dele**:

1. Primeiro vêm músicas dos gêneros com maior pontuação para aquele usuário (músicas de artistas **Premium** valem 1,5x nessa ordem).
2. Se não houver o bastante (usuário novo, por exemplo), o lote é completado com músicas aleatórias, dando chance a artistas novos (artistas Premium têm mais chance no sorteio).

A pontuação por gênero (tabela `preferencia_usuario`) muda conforme o que o usuário faz:

| Ação | Pontos |
|---|---|
| Escolher o gênero no onboarding | +5 |
| Curtir | +3 |
| Salvar | +2 |
| Pular | -1 |

Desfazer uma ação devolve os pontos. Toda música que passa pela tela (curtida, salva ou pulada) vira uma linha em `interacao` e só volta nesta aba quando o usuário já viu todas as outras: aí o feed repete músicas vistas (as que ele não pulou primeiro) em vez de ficar vazio. O artista não interage com os próprios posts.

### Outras abas

| Aba | O que mostra |
|---|---|
| Em alta | Mais curtidas primeiro; no empate, a mais nova |
| Inscrições | Músicas dos artistas que o usuário segue, das mais novas para as mais antigas |
| Recentes | As últimas músicas publicadas |

Diferente do "Para você", essas três abas mostram também músicas já vistas (mas nunca as do próprio usuário) e usam o parâmetro `excluir` para paginar.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Backend | Java 21, Spring Boot 4.1.2, Spring Web MVC, Spring Data JPA (Hibernate), Spring Security, Bean Validation, Flyway |
| Banco | MySQL |
| Frontend | Angular 22 (componentes standalone, signals e novo control flow), TypeScript, RxJS, CSS puro |
| Build | Maven (Maven Wrapper incluso) e npm |

## Arquitetura

```
 Navegador (Angular, :4200)
        │  HTTP + JSON  (Authorization: Basic ...)
        ▼
 API REST (Spring Boot, :8080) ──── MySQL (schema versionado pelo Flyway)
        │
        └── pasta ./uploads  (áudios, capas e fotos enviados)
```

Front e back são projetos independentes que conversam só pela API REST (contrato em [`backend/API.md`](backend/API.md)).

## Estrutura do repositório

```
nextune-development/
├── backend/            API REST (Spring Boot)
│   ├── API.md          Contrato da API para o front
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd Maven Wrapper
│   └── src/
├── frontend/           Aplicação web (Angular)
│   ├── angular.json
│   ├── package.json
│   └── src/
├── .gitignore
└── README.md
```

## Como rodar

### Pré-requisitos

- **JDK 21**
- **MySQL 8+** em execução
- **Node.js** (versão LTS recente, compatível com Angular 22) e **npm**
- Internet no navegador: a fonte *Plus Jakarta Sans* é carregada do Google Fonts (sem ela, o visual usa a fonte do sistema)

### 1. Banco de dados

Crie o banco vazio. As tabelas e os gêneros iniciais são criados pelo Flyway quando o backend sobe.

```sql
CREATE DATABASE nextune CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend

```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

A API sobe em **http://localhost:8080**. Também dá para rodar pelo IntelliJ, executando a classe `NextuneApplication`.

Variáveis de ambiente (todas opcionais, com padrão para desenvolvimento local):

| Variável | Padrão | Para que serve |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/nextune` | URL do banco |
| `DB_USER` | `root` | Usuário do banco |
| `DB_PASSWORD` | *(vazio)* | Senha do banco |
| `UPLOAD_DIR` | `./uploads` | Pasta onde ficam áudios, capas e fotos enviados |
| `CORS_ORIGINS` | `http://localhost:4200` | Origens do front liberadas (separe por vírgula) |

Nunca commite senhas: use variáveis de ambiente. No IntelliJ, defina-as em *Run → Edit Configurations → Environment variables* (`DB_USER=root;DB_PASSWORD=sua_senha`).

Para gerar o `.jar`:

```bash
./mvnw clean package
java -jar target/*.jar
```

### 3. Frontend

```bash
cd frontend
npm install
npm start                     # equivale a ng serve
```

A aplicação abre em **http://localhost:4200**. A URL da API fica em `frontend/src/environments/environment.ts` (`apiUrl: 'http://localhost:8080'`).

### 4. Primeiro uso

> O app começa **vazio**. Para vê-lo preenchido, use os [dados de demonstração](#dados-de-demonstração) (opcional) e entre com uma das contas de teste.

1. Acesse `http://localhost:4200` e crie uma conta.
2. Escolha pelo menos 3 gêneros.
3. Para ter músicas no feed, em uma conta vá em **Quero ser artista**, ative o perfil e publique músicas em **Publicar música**.
4. Entre com **outra conta** para ver o feed, porque ele não mostra os próprios posts.

### Criando um administrador

Não existe endpoint para isso. Promova um usuário direto no banco e entre de novo:

```sql
UPDATE usuario SET role = 'ADMIN' WHERE email = 'seu@email.com';
```

## Autenticação e segurança

O projeto usa **HTTP Basic** com e-mail e senha, validados pelo `CustomUserDetailService`. A senha é guardada com **BCrypt**.

- **Não existe endpoint de login.** Em toda requisição o front envia `Authorization: Basic base64(email:senha)` e o header `X-Requested-With: XMLHttpRequest` (evita o popup nativo de login do navegador em um 401).
- Para validar as credenciais, o front chama `GET /usuarios/me`: **200** = correto, **401** = e-mail ou senha errados.
- No front, a credencial fica no **`sessionStorage` da aba**: recarregar a página (F5) não desloga, mas fechar a aba ou clicar em **Sair** sim. Ao abrir o app ela é validada de novo com `GET /usuarios/me`.
- **Senha errada várias vezes:** 5 erros seguidos para o mesmo e-mail em até 1 minuto travam aquele e-mail por **30 segundos** (`429`, com contagem regressiva no botão de entrar). Acertar a senha zera a contagem.
- **Rotas públicas:** `POST /usuarios` (cadastro), `GET /generos`, `GET /uploads/**` (o `<audio>` e o `<img>` não enviam headers) e o `OPTIONS` do CORS. Todas as demais exigem login, e `/admin/**` exige a role `ADMIN`.
- CSRF desligado, porque a API não usa sessão nem cookies.
- A **role** (`USER` ou `ADMIN`) define permissões de acesso e é sempre definida pelo servidor: o cliente nunca a escolhe. Quem é artista é regra de negócio (existe registro em `artista`).

Como a senha viaja em toda requisição, use **HTTPS** fora do ambiente local. Para produção, uma evolução natural é migrar para JWT.

## API

O contrato completo (rotas, corpos, validações e o fluxo recomendado) está em [`backend/API.md`](backend/API.md). Resumo por área:

| Área | Principais rotas |
|---|---|
| Usuário | `POST /usuarios`, `GET/PUT /usuarios/me`, `POST /usuarios/me/foto`, `POST/DELETE /usuarios/me/capa`, `GET /usuarios/{id}`, `GET /usuarios/me/seguindo` |
| Artista | `POST /artistas/ativar`, `GET/PUT /artistas/me`, `GET /artistas/{id}`, `GET /artistas/{id}/posts`, `GET /artistas/me/posts` |
| Seguidores | `PUT/DELETE /artistas/{id}/seguir`, `GET /artistas/{id}/seguidores` |
| Gêneros e preferências | `GET /generos`, `GET/PUT /preferencias/me` |
| Posts | `POST /posts` (multipart), `GET/PUT/DELETE /posts/{id}`, `PUT /posts/{id}/capa` |
| Feed e interações | `GET /feed` (com `aba` opcional), `POST /interacoes`, `GET /interacoes/curtidas`, `GET /interacoes/salvos` |
| Comentários | `POST/GET /posts/{id}/comentarios`, `DELETE /comentarios/{id}` |
| Denúncias | `POST /denuncias`, `GET /admin/denuncias`, `PATCH /admin/denuncias/{id}/status` |
| Amigos | `GET /amigos`, `GET /amigos/pedidos`, `GET /amigos/enviados`, `GET /amigos/buscar?q=`, `GET/PUT/DELETE /amigos/{usuarioId}`, `GET /amigos/{usuarioId}/curtidas`, `GET /amigos/curtiram?posts=` |
| Premium e estatísticas | `POST/DELETE /artistas/me/premium`, `GET /artistas/me/estatisticas`, `POST /eventos` (cliques) |

**Convenções**

- Erros vêm sempre em `{ timestamp, status, erro, mensagem, campos }`; `campos` traz o erro de cada campo nos 400 de validação.
- Atualizações (`PUT`) são **parciais**: campo ausente mantém o valor e texto vazio (`""`) apaga.
- Listas paginadas usam `?pagina=0&tamanho=20` (máximo 50) e devolvem `{ conteudo, pagina, tamanho, totalElementos, totalPaginas }`.
- Ids são UUID (gêneros usam número) e as datas seguem o ISO-8601.

**Regras de validação principais**

| Campo | Regra |
|---|---|
| Senha | 8 a 72 caracteres |
| URLs (links de artista, `linkMusica`, `fotoPerfil`) | Devem começar com `http://` ou `https://` |
| Título do post | Obrigatório, até 150 caracteres |
| Descrição do post | Até 5000 caracteres |
| Gêneros do post | De 1 a 5 |
| Comentário | De 1 a 1000 caracteres |
| Áudio | mp3, wav, ogg, m4a, aac ou flac, até 20 MB |
| Capa e foto | jpg, jpeg, png ou webp, até 5 MB |

## Banco de dados

O schema é versionado com **Flyway** em `backend/src/main/resources/db/migration`, e o Hibernate roda com `ddl-auto=validate` (ele só confere, nunca altera tabelas).

| Migration | Conteúdo |
|---|---|
| `V1` | Cadastro: `usuario` e `artista` |
| `V2` | Publicações: `post`, `genero` e `post_has_genero` |
| `V3` | Feed e recomendação: `preferencia_usuario` e `interacao` |
| `V4` | Comentários e seguidores: `comentario` e `seguidor` |
| `V5` | Denúncias: `denuncia` |
| `V6` | 20 gêneros iniciais |
| `V7` | Datas passam a guardar hora (ordenação das listas) |
| `V8` | Capa de fundo do perfil (`usuario.capa_perfil`) |
| `V9` | Amizades: `amizade` (pedido pendente ou aceito) |
| `V10` | Premium do artista (`artista.premium`) e `evento` (cliques para as estatísticas) |

```
usuario ──1:1── artista ──1:N── post ──N:M── genero
   │                              │
   ├── interacao (usuario, post) ─┤   uma linha por usuário e post:
   ├── preferencia_usuario ───────┤   curtido, salvo, pulou, segundos_ouvidos
   ├── comentario ────────────────┤
   ├── seguidor (usuario, artista)
   ├── amizade (solicitante, destinatario)
   ├── evento (cliques: perfil, música completa, Spotify, YouTube, Instagram)
   └── denuncia (post ou artista)
```

Decisões de modelagem:

- `usuario` e `artista` têm relação 1:1 (`UNIQUE` em `usuario_id`); ser artista é ter registro em `artista`.
- IDs são **UUID** (`BINARY(16)`), exceto `genero` (`BIGINT`).
- `interacao` tem chave composta `(usuario_id, post_id)`: uma linha por usuário e post.
- `preferencia_usuario` tem `UNIQUE (usuario_id, genero_id)` e guarda a pontuação por gênero.

Regras para migrations:

- **Nunca edite uma migration já aplicada** em outro ambiente: crie uma nova (`V11__...`).
- Em um banco local descartável, dá para recriar o banco do zero se precisar corrigir uma migration ainda não compartilhada.

## Arquivos enviados (upload)

- Os arquivos ficam em disco, na pasta `UPLOAD_DIR` (padrão `./uploads`), separados por tipo: `audio/`, `capa/`, `perfil/` e `capas-perfil/`.
- O servidor gera um **UUID** como nome e mantém só a extensão; o nome original é descartado.
- No banco fica só o caminho público (`/uploads/audio/<uuid>.mp3`). O front monta a URL completa com `apiUrl + caminho`.
- Se a criação do post falha, os arquivos gravados são apagados; trocar a capa, a foto ou a capa de fundo apaga a antiga e excluir o post apaga áudio e capa.
- A validação confere **extensão e tamanho** (não o conteúdo real do arquivo). Acima do limite, a API responde 413.
- `uploads/` deve ficar no `.gitignore`. Em produção, use um volume persistente ou um armazenamento em nuvem (S3, R2), já que o disco de um container pode ser descartado.

## Backend por dentro

Organização **por funcionalidade**: cada pasta reúne tudo de um assunto, e dentro dela as camadas.

```
backend/src/main/java/com/nextune/
├── NextuneApplication.java
├── usuario/       Cadastro, perfil e foto
├── artista/       Perfil de artista
├── post/          Publicação de músicas (upload de áudio e capa)
├── genero/        Lista de gêneros
├── feed/          Feed, abas, interações (curtir, salvar, pular) e preferências
├── comentario/    Comentários em posts
├── seguidor/      Seguir e deixar de seguir artistas
├── denuncia/      Denúncias e moderação (admin)
├── amizade/       Pedidos de amizade, amigos e "Fulano curtiu"
├── estatistica/   Cliques (eventos) e estatísticas do artista Premium
├── security/      SecurityConfig e CustomUserDetailService
└── common/
    ├── config/      CORS e publicação da pasta /uploads
    ├── security/    UsuarioLogado e PermissaoService
    ├── storage/     ArmazenamentoService (gravação de arquivos)
    ├── util/        Conversão de UUID
    ├── validation/  Validações de URLs, arquivos etc.
    └── web/         Tratamento global de erros e paginação
```

Cada funcionalidade segue o mesmo padrão:

```
controller/    Recebe as requisições HTTP
dto/           Objetos de entrada e saída (records)
entity/        Entidades JPA (sufixo Model)
mapper/        Converte entidade em DTO
repository/    Acesso ao banco (Spring Data)
service/       Regras de negócio
```

## Frontend por dentro

```
frontend/src/
├── environments/    URL da API (environment.ts)
├── styles.css       Tema escuro, tokens de cor, formulários, botões e utilitários
└── app/
    ├── app.routes.ts      Rotas com guards e carregamento sob demanda
    ├── app.config.ts      Providers (router com input binding, HttpClient, interceptor)
    ├── core/
    │   ├── models/        Tipos TypeScript dos DTOs da API
    │   ├── services/      AuthService (sessão) e ApiService (chamadas HTTP)
    │   ├── interceptors/  Coloca Authorization e X-Requested-With; trata 401
    │   ├── guards/        authGuard, visitanteGuard, preferenciasGuard e adminGuard
    │   └── util/          Erros da API, lista paginada e validações
    ├── shared/components/ Ícones, logo, selo Premium, avatar, lista de faixas, seletor de gêneros,
    │                      painel de comentários e janela de denúncia
    └── features/
        ├── auth/          Login e cadastro
        ├── onboarding/    Escolha (e edição) dos gêneros
        ├── shell/         Barra lateral e área de conteúdo
        ├── feed/          Feed vertical estilo TikTok, com abas
        ├── biblioteca/    Músicas curtidas e salvas
        ├── post/          Página da música (player, comentários, editar, excluir)
        ├── post-editar/   Edição de uma música publicada
        ├── artista/       Perfil público do artista
        ├── perfil/        Meu perfil (nome, bio, foto, capa de fundo, artistas que sigo)
        ├── amigos/        Buscar pessoas, pedidos de amizade e amigos
        ├── usuario/       Perfil de outra pessoa (amizade e músicas que ela curtiu)
        ├── premium/       Plano Premium para artistas (demonstração)
        ├── estatisticas/  Estatísticas detalhadas do artista Premium
        ├── estudio/       Ativar perfil de artista, editá-lo e ver minhas músicas
        ├── publicar/      Upload de nova música
        └── admin/         Moderação de denúncias
```

### Telas e rotas

| Rota | Tela | Acesso |
|---|---|---|
| `/login` | Login e cadastro | Visitante |
| `/onboarding` | Escolher gêneros | Logado |
| `/` | Feed (abas Para você, Em alta, Inscrições e Recentes) | Logado, com gêneros escolhidos |
| `/curtidas`, `/salvos` | Músicas curtidas e salvas | Logado |
| `/post/:id`, `/post/:id/editar` | Música (player e comentários) e edição | Logado (edição só do dono) |
| `/artista/:id` | Perfil público do artista | Logado |
| `/perfil` | Meu perfil | Logado |
| `/amigos`, `/usuario/:id` | Amigos e perfil de outra pessoa | Logado |
| `/premium` | Plano Premium (assinar ou cancelar) | Logado |
| `/estudio/estatisticas` | Estatísticas detalhadas | Artista Premium |
| `/estudio`, `/publicar` | Virar artista, editar o perfil de artista e publicar | Logado |
| `/admin/denuncias` | Moderação | Admin |

### Como o feed funciona na tela

- Cada card ocupa a área visível e a rolagem "encaixa" um por vez (*scroll-snap*).
- O card visível toca o áudio automaticamente; a próxima faixa é pré-carregada.
- Ao sair de um card, o front envia `POST /interacoes` com os segundos ouvidos e `pulou` (se o usuário não curtiu, não salvou e ouviu menos de 80%).
- Quando restam 3 cards, um novo lote é buscado, enviando os ids já carregados em `excluir`.
- Os botões ao lado do card curtem, comentam (gaveta lateral), salvam, abrem a música completa, controlam o som e denunciam. O duplo clique no card curte. Embaixo de curtir e comentar aparecem os totais.
- Se algum amigo curtiu a música, o card mostra **"Ana curtiu"** (ou "Ana e mais 2 amigos curtiram").
- A cada 10 músicas aparece um **anúncio do Premium** (menos para quem já é Premium). Na primeira vez ele segura a rolagem por 4 segundos e a música pausa.
- Nas listas de faixas (perfil do artista, curtidas, salvos), o número da faixa vira um botão de play ao passar o mouse, e o clique toca o trecho na hora, um áudio por vez.
- Ir ao perfil do artista a partir do card, abrir a música completa e clicar nos links do artista contam como cliques nas estatísticas.
- **Atalhos:** `↑` `↓` navegam, `espaço` toca ou pausa, `L` curte, `S` salva, `C` abre os comentários, `M` muda o som e `Esc` fecha a gaveta.

### Observações sobre o front

- A API não devolve a `role` no perfil. O front descobre se o usuário é **admin** tentando abrir `GET /admin/denuncias` ao entrar (200 = admin). O backend continua sendo quem protege essas rotas.
- Abrir a página de uma música registra a música como vista (um `POST /interacoes` só com o `postId`), e é assim que ela mostra se você já curtiu ou salvou.

## Dados de demonstração

O repositório traz só o app, que começa **vazio**. Os dados de exemplo ficam num **pacote separado e opcional**:
o arquivo `nextune-dados-demo.zip`, na página de [**Releases**](https://github.com/MatheusAEsteves/nextune/releases)
do GitHub (cerca de 19 MB, por causa dos áudios).

1. Suba o banco e o backend normalmente.
2. Baixe e extraia o `nextune-dados-demo.zip` em qualquer pasta.
3. Rode (Node 18+, sem instalar nada):

```bash
node nextune-dados-demo/seed.mjs
```

O script usa a própria API e pode ser rodado mais de uma vez sem duplicar. Ele cria:

- **14 artistas e 50 músicas de verdade:** trechos de 30s de faixas do Kevin MacLeod (incompetech.com), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), com crédito na descrição. Cada música tem capa, e as contas têm foto e capa de perfil.
- **Ouvintes:** 9 com perfil completo e 40 extras, que curtem, salvam, pulam, seguem, comentam e clicam conforme o gosto.
- **Amizades, 4 artistas Premium com estatísticas e 3 denúncias pendentes.**

Contas de teste (senha `12345678`):

| Conta | Para ver |
|---|---|
| `ana@nextune.com` | Ouvinte com amigos, curtidas e salvos |
| `luna@nextune.com` | Artista **Premium** com estatísticas |
| `kaio@nextune.com` | Artista sem Premium (para testar a assinatura) |

Opcional: `docker exec -i nextune-mysql mysql -uroot nextune < nextune-dados-demo/historico.sql` espalha as datas pelos
últimos 30 dias para o gráfico das estatísticas. Mais detalhes no `README.md` dentro do pacote. O código do pacote
fica na branch `dados-demo`.

## Testes

```bash
cd backend && ./mvnw test      # precisa do MySQL acessível (ver variáveis de ambiente)
cd frontend && npm test        # Vitest, via ng test
```

Hoje existem só os testes gerados pelos projetos (o teste de contexto do Spring e o de criação do app Angular). Ampliar a cobertura está no roadmap.

## Solução de problemas

| Sintoma | Causa provável e solução |
|---|---|
| `Access denied for user 'root'` ao subir o backend | Senha do MySQL diferente do padrão: defina `DB_USER` e `DB_PASSWORD` |
| `Unknown database 'nextune'` | O banco não foi criado: rode o `CREATE DATABASE` do passo 1 |
| Erro de *checksum* do Flyway | Uma migration já aplicada foi editada: em banco local, recrie o banco; em outros, crie uma nova migration |
| Front mostra "Não foi possível conectar ao servidor" | Backend fora do ar ou porta 8080 ocupada |
| Erro de CORS no console do navegador | O front precisa estar em `http://localhost:4200`; para outra origem, defina `CORS_ORIGINS` |
| Navegador abre uma janela nativa de login | Faltou o header `X-Requested-With: XMLHttpRequest` na requisição |
| O áudio não toca sozinho | Alguns navegadores bloqueiam o autoplay: o card mostra o ícone de play e um clique resolve |
| Erro 413 ao publicar | Áudio acima de 20 MB ou imagem acima de 5 MB |
| Botão de entrar mostra "Tente de novo em 30s" | 5 senhas erradas seguidas para esse e-mail: espere os 30 segundos |
| Imagem ou áudio não carregam | Abra `http://localhost:8080/uploads/...` direto no navegador para saber se o problema é o arquivo ou a tela |

## Fluxo de trabalho com Git

- `main`: versão estável; recebe mudanças por Pull Request.
- `development`: integração do que está em andamento.
- `feat/<nome>` (ou `fix/`, `docs/`): uma branch por tarefa, criada a partir da `development`, com Pull Request para a `development`.

Mensagens de commit seguem o formato `tipo: descrição` (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`).

Não versionamos `target/`, `node_modules/`, `uploads/` nem arquivos com senhas.

## Limitações conhecidas e roadmap

**Limitações conhecidas**

- HTTP Basic envia a senha em toda requisição, então exige HTTPS fora do ambiente local.
- O upload confere extensão e tamanho, mas não o conteúdo real do arquivo.
- Arquivos ficam no disco local do servidor.
- O Premium é só demonstrativo: não há pagamento nem expiração da assinatura.
- A credencial fica no `sessionStorage` da aba, então um script malicioso rodando na página conseguiria lê-la.
