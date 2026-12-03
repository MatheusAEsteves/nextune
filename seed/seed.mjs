// Popula o Nextune com dados de demonstração usando a própria API (o backend precisa estar rodando).
//
//   node nextune-dados-demo/seed.mjs                       -> usa http://localhost:8080
//   node nextune-dados-demo/seed.mjs http://outro-host:8080
//
// Pode rodar mais de uma vez: o que já existe é pulado (usuários, músicas, comentários iguais...).
// Precisa de Node 18 ou mais novo (usa fetch nativo), sem instalar nada.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AMIZADES, ARTISTAS, COMENTARIOS, CREDITO, DENUNCIAS, OUVINTES, OUVINTES_EXTRAS, SENHA } from './dados.mjs';

const API = process.argv[2] ?? 'http://localhost:8080';
const PASTA = dirname(fileURLToPath(import.meta.url));

// sorteio com semente fixa: rodar de novo dá o mesmo resultado
let semente = 2026;
function sorte() {
  semente = (semente * 1664525 + 1013904223) % 4294967296;
  return semente / 4294967296;
}
const escolher = (lista) => lista[Math.floor(sorte() * lista.length)];

// sorteio separado para os ouvintes extras: assim acrescentá-los não muda o sorteio dos demais
let sementeExtra = 77;
function sorteExtra() {
  sementeExtra = (sementeExtra * 1664525 + 1013904223) % 4294967296;
  return sementeExtra / 4294967296;
}

function cabecalhos(email, senha = SENHA) {
  return {
    Authorization: 'Basic ' + Buffer.from(`${email}:${senha}`).toString('base64'),
    'X-Requested-With': 'XMLHttpRequest',
  };
}

async function chamar(metodo, rota, { email, senha, json, form } = {}) {
  const headers = email ? cabecalhos(email, senha) : { 'X-Requested-With': 'XMLHttpRequest' };
  let body;
  if (json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(json);
  } else if (form) {
    body = form;
  }
  const r = await fetch(API + rota, { method: metodo, headers, body });
  const texto = await r.text();
  let dados = null;
  try { dados = texto ? JSON.parse(texto) : null; } catch { dados = texto; }
  return { status: r.status, ok: r.ok, dados };
}

function arquivo(pasta, nome, tipo) {
  const caminho = join(PASTA, pasta, nome);
  return existsSync(caminho) ? new Blob([readFileSync(caminho)], { type: tipo }) : null;
}

const contagem = { usuarios: 0, artistas: 0, musicas: 0, curtidas: 0, salvos: 0, seguindo: 0, comentarios: 0, denuncias: 0, amizades: 0, premium: 0, cliques: 0 };

// ---------------------------------------------------------------- 0. API no ar?
const generosResp = await chamar('GET', '/generos').catch(() => null);
if (!generosResp?.ok) {
  console.error(`Não consegui acessar ${API}/generos. O backend está rodando?`);
  process.exit(1);
}
const idGenero = Object.fromEntries(generosResp.dados.map((g) => [g.nome, g.id]));

// ---------------------------------------------------------------- 1. Contas, gêneros favoritos, bio, foto e capa
async function prepararConta({ email, nome, bio, generos }) {
  const criado = await chamar('POST', '/usuarios', { json: { nome, email, senha: SENHA } });
  if (criado.status === 201 || criado.status === 200) {
    contagem.usuarios++;
    contasNovas.add(email);
  }

  const eu = await chamar('GET', '/usuarios/me', { email });
  if (!eu.ok) {
    console.warn(`  ! ${email}: já existe com outra senha, pulando`);
    return false;
  }
  await chamar('PUT', '/preferencias/me', { email, json: { generoIds: generos.map((g) => idGenero[g]) } });
  if (!eu.dados.bio && bio) await chamar('PUT', '/usuarios/me', { email, json: { bio } });
  if (!eu.dados.fotoPerfil) {
    const foto = arquivo('fotos', email.split('@')[0] + '.jpg', 'image/jpeg');
    if (foto) {
      const form = new FormData();
      form.append('foto', foto, 'foto.jpg');
      await chamar('POST', '/usuarios/me/foto', { email, form });
    }
  }
  // capa de fundo do perfil (se o backend ainda não tiver esse recurso, o campo não vem e pulamos)
  if ('capaPerfil' in eu.dados && !eu.dados.capaPerfil) {
    const capa = arquivo('capas-perfil', email.split('@')[0] + '.jpg', 'image/jpeg');
    if (capa) {
      const form = new FormData();
      form.append('capa', capa, 'capa.jpg');
      await chamar('POST', '/usuarios/me/capa', { email, form });
    }
  }
  return true;
}

console.log('1/8 Contas...');
const contasOk = new Set();
const contasNovas = new Set(); // criadas nesta execução (cliques só para elas, para não duplicar)
for (const pessoa of [...ARTISTAS, ...OUVINTES, ...OUVINTES_EXTRAS]) {
  if (await prepararConta(pessoa)) contasOk.add(pessoa.email);
}

// ---------------------------------------------------------------- 2. Perfis de artista e músicas
console.log('2/8 Artistas e músicas...');
const posts = []; // { id, titulo, generos, artistaId, dono }
const artistaIdPorEmail = {};
for (const a of ARTISTAS) {
  if (!contasOk.has(a.email)) continue;
  let artista = await chamar('GET', '/artistas/me', { email: a.email });
  if (artista.status === 404) {
    artista = await chamar('POST', '/artistas/ativar', { email: a.email, json: { nomeArtistico: a.nomeArtistico, ...a.links } });
    if (artista.ok) contagem.artistas++;
  }
  if (!artista.ok) {
    console.warn(`  ! não consegui ativar o artista ${a.nomeArtistico}:`, artista.dados);
    continue;
  }
  artistaIdPorEmail[a.email] = artista.dados.id;
  if (a.premium && artista.dados.premium === false) {
    const r = await chamar('POST', '/artistas/me/premium', { email: a.email });
    if (r.ok) contagem.premium++;
  }

  const meus = await chamar('GET', '/artistas/me/posts?tamanho=100', { email: a.email });
  const existentes = new Map((meus.dados?.conteudo ?? []).map((p) => [p.titulo, p]));

  for (const f of a.faixas) {
    let post = existentes.get(f.arquivo);
    if (!post) {
      const audio = arquivo('audios', f.arquivo + '.mp3', 'audio/mpeg');
      const capa = arquivo('capas', f.arquivo + '.jpg', 'image/jpeg');
      if (!audio || !capa) {
        console.warn(`  ! faltam arquivos de "${f.arquivo}", pulando`);
        continue;
      }
      const form = new FormData();
      form.append('titulo', f.arquivo);
      form.append('descricao', `${f.descricao}\n\n${CREDITO(f.arquivo)}`);
      form.append('linkMusica', 'https://incompetech.com/music/royalty-free/music.html');
      a.generos.forEach((g) => form.append('generoIds', String(idGenero[g])));
      form.append('audio', audio, 'trecho.mp3');
      form.append('capa', capa, 'capa.jpg');
      const r = await chamar('POST', '/posts', { email: a.email, form });
      if (!r.ok) {
        console.warn(`  ! erro ao publicar "${f.arquivo}":`, r.status, r.dados);
        continue;
      }
      post = r.dados;
      contagem.musicas++;
    }
    posts.push({ id: post.id, titulo: f.arquivo, generos: a.generos, artistaId: artistaIdPorEmail[a.email], dono: a.email });
  }
}

// ---------------------------------------------------------------- 3. Curtidas, salvos e músicas puladas
console.log('3/8 Curtidas e salvos...');
const ouvintes = OUVINTES.filter((o) => contasOk.has(o.email));
const todos = [...ouvintes, ...ARTISTAS.filter((a) => contasOk.has(a.email))];
for (const pessoa of todos) {
  const ehOuvinte = ouvintes.includes(pessoa);
  for (const post of posts) {
    if (post.dono === pessoa.email) continue; // não dá para interagir com a própria música
    const combina = post.generos.some((g) => pessoa.generos.includes(g));
    const chanceCurtir = ehOuvinte ? (combina ? 0.75 : 0.15) : (combina ? 0.35 : 0.05);
    const curtido = sorte() < chanceCurtir;
    const salvo = curtido && sorte() < 0.4;
    const pulou = !curtido && sorte() < 0.35;
    if (!curtido && !salvo && !pulou) continue;
    const r = await chamar('POST', '/interacoes', {
      email: pessoa.email,
      json: { postId: post.id, curtido, salvo, pulou, segundosOuvidos: pulou ? 3 + Math.floor(sorte() * 5) : 15 + Math.floor(sorte() * 15) },
    });
    if (r.ok) {
      if (curtido) contagem.curtidas++;
      if (salvo) contagem.salvos++;
    }
  }
}

// ---------------------------------------------------------------- 4. Seguidores
console.log('4/8 Seguidores...');
for (const pessoa of todos) {
  for (const a of ARTISTAS) {
    const artistaId = artistaIdPorEmail[a.email];
    if (!artistaId || a.email === pessoa.email) continue;
    const combina = a.generos.some((g) => pessoa.generos.includes(g));
    if (sorte() < (combina ? 0.7 : 0.08)) {
      const r = await chamar('PUT', `/artistas/${artistaId}/seguir`, { email: pessoa.email });
      if (r.ok) contagem.seguindo++;
    }
  }
}

// ---------------------------------------------------------------- 5. Comentários
console.log('5/8 Comentários...');
for (const post of posts) {
  const quantos = Math.floor(sorte() * 6); // 0 a 5 por música
  if (quantos === 0) continue;
  const lista = await chamar('GET', `/posts/${post.id}/comentarios?tamanho=100`, { email: ouvintes[0]?.email ?? post.dono });
  const jaTem = new Set((lista.dados?.conteudo ?? []).map((c) => c.autor?.nome + '|' + c.conteudo));
  const frases = [...COMENTARIOS.geral, ...post.generos.flatMap((g) => COMENTARIOS[g] ?? [])];
  const candidatos = todos.filter((p) => p.email !== post.dono);
  for (let i = 0; i < quantos; i++) {
    const autor = escolher(candidatos);
    const texto = escolher(frases);
    if (jaTem.has(autor.nome + '|' + texto)) continue;
    jaTem.add(autor.nome + '|' + texto);
    const r = await chamar('POST', `/posts/${post.id}/comentarios`, { email: autor.email, json: { conteudo: texto } });
    if (r.ok) contagem.comentarios++;
  }
}

// ---------------------------------------------------------------- 6. Denúncias (aparecem para o admin)
console.log('6/8 Denúncias...');
for (const d of DENUNCIAS) {
  const post = posts.find((p) => p.titulo === d.faixa);
  if (!post || !contasOk.has(d.autor)) continue;
  const r = await chamar('POST', '/denuncias', { email: d.autor, json: { postId: post.id, motivo: d.motivo, descricao: d.descricao } });
  if (r.ok) contagem.denuncias++; // 409 = já existe uma pendente igual
}

// ---------------------------------------------------------------- 7. Amizades
console.log('7/8 Amizades...');
const idPorEmail = {};
for (const email of contasOk) {
  const eu = await chamar('GET', '/usuarios/me', { email });
  if (eu.ok) idPorEmail[email] = eu.dados.id;
}
for (const [de, para, aceita] of AMIZADES) {
  if (!idPorEmail[de] || !idPorEmail[para]) continue;
  const pedido = await chamar('PUT', `/amigos/${idPorEmail[para]}`, { email: de });
  if (pedido.status === 404) {
    console.log('  (backend sem amigos ainda, pulando)');
    break;
  }
  if (aceita) {
    const r = await chamar('PUT', `/amigos/${idPorEmail[de]}`, { email: para }); // o outro aceita
    if (r.ok && r.dados?.status === 'AMIGOS') contagem.amizades++;
  }
}

// ---------------------------------------------------------------- 8. Ouvintes extras e cliques (estatísticas)
// Os 40 ouvintes extras veem, ouvem, curtem, pulam e seguem (sorteio próprio). Cliques não são "estado" como
// curtir (rodar de novo duplicaria), por isso só quem foi criado nesta execução clica.
console.log('8/8 Ouvintes extras e cliques...');
const extras = OUVINTES_EXTRAS.filter((o) => contasOk.has(o.email));
for (const pessoa of extras) {
  for (const post of posts) {
    const combina = post.generos.some((g) => pessoa.generos.includes(g));
    if (sorteExtra() > (combina ? 0.85 : 0.3)) continue; // não chegou a ver essa música
    const curtido = sorteExtra() < (combina ? 0.55 : 0.1);
    const salvo = curtido && sorteExtra() < 0.35;
    const pulou = !curtido && sorteExtra() < 0.45;
    const segundos = pulou ? 2 + Math.floor(sorteExtra() * 6) : 10 + Math.floor(sorteExtra() * 21);
    const r = await chamar('POST', '/interacoes', { email: pessoa.email, json: { postId: post.id, curtido, salvo, pulou, segundosOuvidos: segundos } });
    if (r.ok) {
      if (curtido) contagem.curtidas++;
      if (salvo) contagem.salvos++;
    }
  }
  for (const a of ARTISTAS) {
    const artistaId = artistaIdPorEmail[a.email];
    if (artistaId && a.generos.some((g) => pessoa.generos.includes(g)) && sorteExtra() < 0.45) {
      const r = await chamar('PUT', `/artistas/${artistaId}/seguir`, { email: pessoa.email });
      if (r.ok) contagem.seguindo++;
    }
  }
}

const estatisticasNoAr = (await chamar('POST', '/eventos', { email: [...contasOk][0], json: {} })).status !== 404;
if (!estatisticasNoAr) {
  console.log('  (backend sem estatísticas ainda, cliques pulados)');
} else {
  for (const pessoa of [...ouvintes, ...extras]) {
    if (!contasNovas.has(pessoa.email)) continue;
    for (const post of posts) {
      if (!post.generos.some((g) => pessoa.generos.includes(g))) continue;
      if (sorteExtra() < 0.3) {
        const r = await chamar('POST', '/eventos', { email: pessoa.email, json: { tipo: 'PERFIL', postId: post.id } });
        if (r.ok) contagem.cliques++;
      }
      if (sorteExtra() < 0.15) {
        const r = await chamar('POST', '/eventos', { email: pessoa.email, json: { tipo: 'MUSICA_COMPLETA', postId: post.id } });
        if (r.ok) contagem.cliques++;
      }
    }
    for (const a of ARTISTAS) {
      const artistaId = artistaIdPorEmail[a.email];
      if (!artistaId || !a.generos.some((g) => pessoa.generos.includes(g))) continue;
      for (const [tipo, campo] of [['SPOTIFY', 'spotifyUrl'], ['YOUTUBE', 'youtubeUrl'], ['INSTAGRAM', 'instagramUrl']]) {
        if (a.links[campo] && sorteExtra() < 0.35) {
          const r = await chamar('POST', '/eventos', { email: pessoa.email, json: { tipo, artistaId } });
          if (r.ok) contagem.cliques++;
        }
      }
    }
  }
}

console.log('\nPronto!', contagem);
console.log('(curtidas, salvos e seguindo são reaplicados a cada execução, sem duplicar)');
console.log(`Contas de exemplo (senha ${SENHA}): ${OUVINTES[0].email} (ouvinte), ${ARTISTAS[0].email} (artista Premium)`);
console.log('Para espalhar as datas pelos últimos 30 dias (gráfico das estatísticas), veja o README.md do pacote.');
