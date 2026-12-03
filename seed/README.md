# Nextune: dados de demonstração

Pacote **opcional** para ver o Nextune preenchido. O app funciona normalmente sem ele (começa vazio).

Ele cria, pela própria API do Nextune: artistas, músicas, capas, fotos e capas de perfil, ouvintes, curtidas,
salvos, seguidores, comentários, amizades, artistas Premium com estatísticas e denúncias.

## Como usar

1. Suba o banco e o backend do Nextune normalmente (`http://localhost:8080`).
2. Extraia este pacote em qualquer pasta.
3. Rode (precisa de Node 18 ou mais novo, sem instalar nada):

```bash
node nextune-dados-demo/seed.mjs
```

Pode rodar mais de uma vez: o que já existe é pulado. Para outro endereço:
`node nextune-dados-demo/seed.mjs http://meu-servidor:8080`.

### Histórico para o gráfico (opcional)

Pela API tudo nasce com a data de hoje, então o gráfico "Visualizações nos últimos 14 dias" das estatísticas fica
com uma barra só. Para espalhar as visualizações e os cliques recém-criados pelos últimos 30 dias:

```bash
docker exec -i nextune-mysql mysql -uroot nextune < nextune-dados-demo/historico.sql
```

Só altera o que foi criado nas últimas 24 horas.

## O que entra

- **14 artistas** com 50 músicas, de clássica, rock, metal, blues, jazz, R&B, eletrônica, pop, lo-fi e funk. Cada uma tem capa e trecho de 30s.
- **9 ouvintes** com gêneros favoritos, bio e foto, que curtem, salvam, pulam, seguem e comentam de acordo com o gosto.
- **40 ouvintes extras** (nomes gerados) que veem, ouvem, curtem, pulam, seguem e clicam, para dar volume às estatísticas.
- **Amizades** entre os ouvintes (e 2 pedidos pendentes), para o selo "Fulano curtiu" no feed.
- **4 artistas Premium** (Luna Rocha, Orquestra Aurora, Sala de Estar e Pixel Nave) com cliques para as estatísticas.
- **3 denúncias pendentes** para a tela de administração.

Recursos que o seu backend ainda não tiver (capa de perfil, amigos, Premium) são pulados sem erro.

## Contas

Todas usam a senha `12345678`. A lista completa está em `dados.mjs`.

| Conta | Para ver |
|---|---|
| `ana@nextune.com` | Ouvinte com amigos, curtidas e salvos |
| `luna@nextune.com` | Artista **Premium** com estatísticas |
| `kaio@nextune.com` | Artista sem Premium (para testar a assinatura) |

## Músicas e imagens

As músicas são trechos de faixas reais do **Kevin MacLeod (incompetech.com)**, licença
[Creative Commons BY 4.0](https://creativecommons.org/licenses/by/4.0/). O crédito vai na descrição de cada música.
Os artistas e ouvintes são fictícios; capas e fotos foram geradas para o projeto.

| Pasta | Conteúdo |
|---|---|
| `audios/` | trechos de 30s em mp3 (96 kbps) |
| `capas/` | capas 600×600 em jpg |
| `fotos/` | fotos de perfil 400×400 em jpg |
| `capas-perfil/` | capas de fundo do perfil 1500×500 em jpg |
