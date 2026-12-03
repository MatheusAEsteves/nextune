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
- Cadastro, login e edição de perfil (nome, bio e foto).
- Onboarding: escolha dos gêneros que curte (pode ser editado depois).
- Feed infinito com áudio tocando automaticamente, em quatro abas: **Para você**, **Em alta**, **Inscrições** e **Recentes**.
- Curtir (inclusive com duplo clique no card), salvar, comentar e abrir a música completa.
- Seguir artistas e ver o perfil público deles.
- Listas de **músicas curtidas** e **salvas**.
- Denunciar músicas e artistas.

**Artista**
- Ativar o perfil de artista (nome artístico e links do Instagram, Spotify e YouTube).
- Publicar músicas: áudio (trecho), capa, link da música completa e de 1 a 5 gêneros.
- Editar e excluir as próprias músicas e acompanhá-las no estúdio.

**Administrador**
- Listar denúncias por status e marcá-las como pendente, analisada ou resolvida.
- Excluir músicas e comentários de qualquer usuário.

## Como o feed funciona

### Aba "Para você" (recomendação)

Cada requisição devolve um lote de músicas **que o usuário ainda não viu** e que **não são dele**:

1. Primeiro vêm músicas dos gêneros com maior pontuação para aquele usuário.
2. Se não houver o bastante (usuário novo, por exemplo), o lote é completado com músicas aleatórias, dando chance a artistas novos.

A pontuação por gênero (tabela `preferencia_usuario`) muda conforme o que o usuário faz:

| Ação | Pontos |
|---|---|
| Escolher o gênero no onboarding | +5 |
| Curtir | +3 |
| Salvar | +2 |
| Pular | -1 |

Desfazer uma ação devolve os pontos. Toda música que passa pela tela (curtida, salva ou pulada) vira uma linha em `interacao` e não volta nesta aba. O artista não interage com os próprios posts.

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
- No front, as credenciais ficam **somente em memória** (nunca em `localStorage`), então recarregar a página (F5) desloga o usuário.
- **Rotas públicas:** `POST /usuarios` (cadastro), `GET /generos`, `GET /uploads/**` (o `<audio>` e o `<img>` não enviam headers) e o `OPTIONS` do CORS. Todas as demais exigem login, e `/admin/**` exige a role `ADMIN`.
- CSRF desligado, porque a API não usa sessão nem cookies.
- A **role** (`USER` ou `ADMIN`) define permissões de acesso e é sempre definida pelo servidor: o cliente nunca a escolhe. Quem é artista é regra de negócio (existe registro em `artista`).

Como a senha viaja em toda requisição, use **HTTPS** fora do ambiente local. Para produção, uma evolução natural é migrar para JWT.

## API

O contrato completo (rotas, corpos, validações e o fluxo recomendado) está em [`backend/API.md`](backend/API.md). Resumo por área:

| Área | Principais rotas |
|---|---|
| Usuário | `POST /usuarios`, `GET/PUT /usuarios/me`, `POST /usuarios/me/foto`, `GET /usuarios/{id}`, `GET /usuarios/me/seguindo` |
| Artista | `POST /artistas/ativar`, `GET/PUT /artistas/me`, `GET /artistas/{id}`, `GET /artistas/{id}/posts`, `GET /artistas/me/posts` |
| Seguidores | `PUT/DELETE /artistas/{id}/seguir`, `GET /artistas/{id}/seguidores` |
| Gêneros e preferências | `GET /generos`, `GET/PUT /preferencias/me` |
| Posts | `POST /posts` (multipart), `GET/PUT/DELETE /posts/{id}`, `PUT /posts/{id}/capa` |
| Feed e interações | `GET /feed` (com `aba` opcional), `POST /interacoes`, `GET /interacoes/curtidas`, `GET /interacoes/salvos` |
| Comentários | `POST/GET /posts/{id}/comentarios`, `DELETE /comentarios/{id}` |
| Denúncias | `POST /denuncias`, `GET /admin/denuncias`, `PATCH /admin/denuncias/{id}/status` |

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

```
usuario ──1:1── artista ──1:N── post ──N:M── genero
   │                              │
   ├── interacao (usuario, post) ─┤   uma linha por usuário e post:
   ├── preferencia_usuario ───────┤   curtido, salvo, pulou, segundos_ouvidos
   ├── comentario ────────────────┤
   ├── seguidor (usuario, artista)
   └── denuncia (post ou artista)
```

Decisões de modelagem:

- `usuario` e `artista` têm relação 1:1 (`UNIQUE` em `usuario_id`); ser artista é ter registro em `artista`.
- IDs são **UUID** (`BINARY(16)`), exceto `genero` (`BIGINT`).
- `interacao` tem chave composta `(usuario_id, post_id)`: uma linha por usuário e post.
- `preferencia_usuario` tem `UNIQUE (usuario_id, genero_id)` e guarda a pontuação por gênero.

Regras para migrations:

- **Nunca edite uma migration já aplicada** em outro ambiente: crie uma nova (`V8__...`).
- Em um banco local descartável, dá para recriar o banco do zero se precisar corrigir uma migration ainda não compartilhada.

## Arquivos enviados (upload)

- Os arquivos ficam em disco, na pasta `UPLOAD_DIR` (padrão `./uploads`), separados por tipo: `audio/`, `capa/` e `perfil/`.
- O servidor gera um **UUID** como nome e mantém só a extensão; o nome original é descartado.
- No banco fica só o caminho público (`/uploads/audio/<uuid>.mp3`). O front monta a URL completa com `apiUrl + caminho`.
- Se a criação do post falha, os arquivos gravados são apagados; trocar a capa ou a foto apaga a antiga e excluir o post apaga áudio e capa.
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
    ├── shared/components/ Ícones, avatar, lista de faixas, seletor de gêneros,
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
        ├── perfil/        Meu perfil (nome, bio, foto, artistas que sigo)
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
| `/estudio`, `/publicar` | Virar artista, editar o perfil de artista e publicar | Logado |
| `/admin/denuncias` | Moderação | Admin |

### Como o feed funciona na tela

- Cada card ocupa a área visível e a rolagem "encaixa" um por vez (*scroll-snap*).
- O card visível toca o áudio automaticamente; a próxima faixa é pré-carregada.
- Ao sair de um card, o front envia `POST /interacoes` com os segundos ouvidos e `pulou` (se o usuário não curtiu, não salvou e ouviu menos de 80%).
- Quando restam 3 cards, um novo lote é buscado, enviando os ids já carregados em `excluir`.
- Os botões ao lado do card curtem, comentam (gaveta lateral), salvam, abrem a música completa, controlam o som e denunciam. O duplo clique no card curte.
- Nas listas de faixas (perfil do artista, curtidas, salvos), o número da faixa vira um botão de play ao passar o mouse, e o clique toca o trecho na hora, um áudio por vez.
- **Atalhos:** `↑` `↓` navegam, `espaço` toca ou pausa, `L` curte, `S` salva, `C` abre os comentários, `M` muda o som e `Esc` fecha a gaveta.

### Observações sobre o front

- A API não devolve a `role` no perfil. O front descobre se o usuário é **admin** tentando abrir `GET /admin/denuncias` ao entrar (200 = admin). O backend continua sendo quem protege essas rotas.
- Abrir a página de uma música registra a música como vista (um `POST /interacoes` só com o `postId`), e é assim que ela mostra se você já curtiu ou salvou.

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
| Dá F5 e volta para o login | Esperado: as credenciais ficam só em memória |
| Imagem ou áudio não carregam | Abra `http://localhost:8080/uploads/...` direto no navegador para saber se o problema é o arquivo ou a tela |

## Fluxo de trabalho com Git

- `main`: versão estável; recebe mudanças por Pull Request.
- `develop`: integração do que está em andamento.
- `feature/<nome>`: uma branch por tarefa, com Pull Request para a `develop`.

Mensagens de commit seguem o formato `tipo: descrição` (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`).

Não versionamos `target/`, `node_modules/`, `uploads/` nem arquivos com senhas.

## Limitações conhecidas e roadmap

**Limitações conhecidas**

- Recarregar a página (F5) desloga, e depois do login o usuário sempre cai no feed.
- HTTP Basic envia a senha em toda requisição, então exige HTTPS fora do ambiente local.
- O upload confere extensão e tamanho, mas não o conteúdo real do arquivo.
- Arquivos ficam no disco local do servidor.
- Não há tela para ver o perfil de quem não é artista.

**Roadmap**

- [x] Cadastro, autenticação e perfil
- [x] Perfil de artista e publicação de músicas
- [x] Feed com recomendação por gênero, abas e interações
- [x] Comentários, seguidores e denúncias
- [x] Frontend completo (feed, biblioteca, perfis, estúdio, publicação e admin)
- [ ] Adicionar `role` ao `GET /usuarios/me` (evita a checagem de admin por tentativa)
- [ ] Testes automatizados do backend e do frontend
- [ ] Migrar a autenticação para JWT
- [ ] Painel de estatísticas para o artista (plays, curtidas, seguidores)
- [ ] Decaimento das preferências antigas na recomendação
- [ ] Deploy com HTTPS e armazenamento de arquivos em nuvem
