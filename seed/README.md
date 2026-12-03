# Dados de demonstração

Popula o Nextune com artistas, músicas, capas, fotos e capas de perfil, curtidas, salvos, seguidores, comentários, amizades e denúncias, tudo pela própria API.

## Como rodar

Com o MySQL e o backend rodando (`localhost:8080`):

```bash
node seed/seed.mjs
```

Precisa de Node 18 ou mais novo e não instala nada. Pode rodar mais de uma vez: o que já existe é pulado.
Para outro endereço: `node seed/seed.mjs http://meu-servidor:8080`.

### Histórico para o gráfico (opcional)

Pela API tudo nasce com a data de hoje, então o gráfico "Visualizações nos últimos 14 dias" das estatísticas
fica com uma barra só. Para espalhar as visualizações e os cliques recém-criados pelos últimos 30 dias:

```bash
docker exec -i nextune-mysql mysql -uroot nextune < seed/historico.sql
```

Só altera o que foi criado nas últimas 24 horas.

## O que entra

- **14 artistas** com 50 músicas, de clássica, rock, metal, blues, jazz, R&B, eletrônica, pop, lo-fi e funk. Cada uma tem capa e trecho de 30s.
- **9 ouvintes** com gêneros favoritos, bio e foto, que curtem, salvam, pulam, seguem e comentam de acordo com o gosto.
- **40 ouvintes extras** (nomes gerados) que veem, ouvem, curtem, pulam, seguem e clicam, para dar volume às estatísticas.
- **Amizades** entre os ouvintes (e 2 pedidos pendentes), para o selo "Fulano curtiu" no feed.
- **4 artistas Premium** (Luna Rocha, Orquestra Aurora, Sala de Estar e Pixel Nave) e cliques de exemplo para as estatísticas.
- **3 denúncias pendentes** para a tela de administração.

Todas as contas usam a senha `12345678`. Exemplos: `ana@nextune.com` (ouvinte) e `luna@nextune.com` (artista Premium).
A lista completa está em `dados.mjs`.

## Músicas

As músicas são trechos de faixas reais do **Kevin MacLeod (incompetech.com)**, licença
[Creative Commons BY 4.0](https://creativecommons.org/licenses/by/4.0/). O crédito vai na descrição de cada post.
Os artistas e ouvintes são fictícios; capas e fotos foram geradas para o projeto.

| Pasta | Conteúdo |
|---|---|
| `audios/` | trechos de 30s em mp3 (96 kbps) |
| `capas/` | capas 600×600 em jpg |
| `fotos/` | fotos de perfil 400×400 em jpg |
| `capas-perfil/` | capas de fundo do perfil 1500×500 em jpg |
