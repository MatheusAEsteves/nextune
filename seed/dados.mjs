// Catálogo dos dados de demonstração. Lido pelo seed.mjs.
//
// As músicas são trechos reais de faixas do Kevin MacLeod (incompetech.com), licença Creative Commons BY 4.0:
// pode usar e modificar desde que dê o crédito, que vai na descrição de cada post.
// Os artistas e ouvintes são fictícios. Todas as contas usam a senha SENHA.

export const SENHA = '12345678';

export const CREDITO = (faixa) =>
  `"${faixa}" de Kevin MacLeod (incompetech.com), licença Creative Commons BY 4.0.`;

/**
 * arquivo = nome do mp3 em seed/audios e da capa em seed/capas (sem extensão).
 * cores = paleta das capas daquele artista.
 * premium = assina o plano Premium (demonstração): selo, mais recomendação e estatísticas.
 */
export const ARTISTAS = [
  {
    email: 'luna@nextune.com', nome: 'Luna Rocha', nomeArtistico: 'Luna Rocha', premium: true,
    bio: 'Cantora e compositora de São Paulo. Pop com cara de fim de tarde.',
    generos: ['Pop', 'Indie'], cores: ['#ff3b5c', '#6a11cb'],
    links: { instagramUrl: 'https://instagram.com/', spotifyUrl: 'https://open.spotify.com/' },
    faixas: [
      { arquivo: 'Carefree', descricao: 'Pra ouvir de janela aberta, sem pressa nenhuma.' },
      { arquivo: 'Wallpaper', descricao: 'Aquela música que fica de fundo e quando vê você está cantarolando.' },
      { arquivo: 'Inspired', descricao: 'Escrevi pensando em todo mundo que está começando alguma coisa.' },
    ],
  },
  {
    email: 'kaio@nextune.com', nome: 'Kaio Beats', nomeArtistico: 'Kaio Beats',
    bio: 'Produtor. Groove, grave e caixa seca.',
    generos: ['Funk', 'Hip Hop'], cores: ['#00c6ff', '#0072ff'],
    links: { instagramUrl: 'https://instagram.com/', youtubeUrl: 'https://youtube.com/' },
    faixas: [
      { arquivo: 'Funky Chunk', descricao: 'Baixo na frente, do jeito que tem que ser.' },
      { arquivo: 'Hustle', descricao: 'Trilha pra correria do dia a dia.' },
      { arquivo: 'Cool Vibes', descricao: 'Beat tranquilo pra rimar em cima.' },
    ],
  },
  {
    email: 'mare@nextune.com', nome: 'Banda Maré', nomeArtistico: 'Banda Maré',
    bio: 'Trio de jazz e bossa de Florianópolis.',
    generos: ['Jazz', 'MPB'], cores: ['#f7971e', '#e8115b'],
    links: { instagramUrl: 'https://instagram.com/', spotifyUrl: 'https://open.spotify.com/' },
    faixas: [
      { arquivo: 'Bossa Antigua', descricao: 'Nossa homenagem à bossa que a gente cresceu ouvindo.' },
      { arquivo: 'Local Forecast - Elevator', descricao: 'Gravada num domingo de chuva, tudo ao vivo.' },
      { arquivo: 'Blue Feather', descricao: 'Piano, contrabaixo e muita calma.' },
    ],
  },
  {
    email: 'neon@nextune.com', nome: 'DJ Neon', nomeArtistico: 'DJ Neon',
    bio: 'Sintetizadores, 8-bit e pista cheia.',
    generos: ['Eletrônica', 'Lo-fi'], cores: ['#a8ff78', '#11998e'],
    links: { instagramUrl: 'https://instagram.com/', youtubeUrl: 'https://youtube.com/' },
    faixas: [
      { arquivo: 'Pixel Peeker Polka - faster', descricao: 'Polka de videogame acelerada. Confia.' },
      { arquivo: 'Investigations', descricao: 'Clima de série policial dos anos 70.' },
      { arquivo: 'Hard Boiled', descricao: 'Detetive, chapéu e saxofone.' },
    ],
  },
  {
    email: 'teste@nextune.com', nome: 'Teste', nomeArtistico: 'Teste Band',
    bio: 'Conta de testes da equipe (admin).',
    generos: ['Jazz', 'Indie'], cores: ['#ff6b3d', '#8400e7'],
    links: {},
    faixas: [
      { arquivo: 'Sneaky Snitch', descricao: 'Andando na ponta dos pés.' },
      { arquivo: 'Monkeys Spinning Monkeys', descricao: 'Impossível ouvir sem sorrir.' },
      { arquivo: 'Fluffing a Duck', descricao: 'A mais boba e a mais divertida do repertório.' },
    ],
  },
  {
    email: 'aurora@nextune.com', nome: 'Orquestra Aurora', nomeArtistico: 'Orquestra Aurora', premium: true,
    bio: 'Orquestra de câmara jovem. Clássicos com arranjos para piano e cordas.',
    generos: ['Clássica'], cores: ['#2c3e50', '#bdc3c7'],
    links: { youtubeUrl: 'https://youtube.com/' },
    faixas: [
      { arquivo: 'Gymnopedie No 1', descricao: 'Satie, devagar e com muito espaço entre as notas.' },
      { arquivo: 'Canon in D Major', descricao: 'O Cânone de Pachelbel, sim, aquele dos casamentos.' },
      { arquivo: 'Danse Macabre', descricao: 'Saint-Saëns para ouvir à meia-noite.' },
      { arquivo: 'Crinoline Dreams', descricao: 'Valsa delicada, como um baile antigo.' },
    ],
  },
  {
    email: 'trovoes@nextune.com', nome: 'Os Trovões', nomeArtistico: 'Os Trovões',
    bio: 'Rock de garagem desde 2019. Guitarra alta e refrão grudento.',
    generos: ['Rock'], cores: ['#c31432', '#240b36'],
    links: { instagramUrl: 'https://instagram.com/', spotifyUrl: 'https://open.spotify.com/' },
    faixas: [
      { arquivo: 'Fearless First', descricao: 'Primeira do show, sempre. Abre a roda.' },
      { arquivo: 'Sax Rock and Roll', descricao: 'Chamamos um saxofonista e não deixamos ele ir embora.' },
      { arquivo: 'Rhinoceros', descricao: 'Pesada e sem freio.' },
      { arquivo: 'Clash Defiant', descricao: 'Pra ouvir antes de uma prova difícil.' },
    ],
  },
  {
    email: 'ferrovelho@nextune.com', nome: 'Ferro Velho', nomeArtistico: 'Ferro Velho',
    bio: 'Metal instrumental. Afinação baixa, volume alto.',
    generos: ['Metal', 'Rock'], cores: ['#434343', '#000000'],
    links: { youtubeUrl: 'https://youtube.com/' },
    faixas: [
      { arquivo: 'Metalmania', descricao: 'Bateria dupla do começo ao fim.' },
      { arquivo: 'Malicious', descricao: 'Riff sombrio, gravado em um take só.' },
      { arquivo: 'Volatile Reaction', descricao: 'Instável, explosiva, do jeito que a gente gosta.' },
    ],
  },
  {
    email: 'zeblues@nextune.com', nome: 'Zé do Blues', nomeArtistico: 'Zé do Blues',
    bio: 'Guitarra, slide e histórias de estrada.',
    generos: ['Blues'], cores: ['#1e3c72', '#2a5298'],
    links: { instagramUrl: 'https://instagram.com/' },
    faixas: [
      { arquivo: 'Slow Burn', descricao: 'Blues lento, de fim de noite.' },
      { arquivo: 'Laid Back Guitars', descricao: 'Duas guitarras conversando sem pressa.' },
      { arquivo: 'Walking Along', descricao: 'Pra caminhar pela cidade sem destino.' },
    ],
  },
  {
    email: 'saladeestar@nextune.com', nome: 'Sala de Estar', nomeArtistico: 'Sala de Estar', premium: true,
    bio: 'Quarteto de jazz e soul que toca em bares de Belo Horizonte.',
    generos: ['Jazz', 'R&B'], cores: ['#8e2de2', '#4a00e0'],
    links: { instagramUrl: 'https://instagram.com/', spotifyUrl: 'https://open.spotify.com/' },
    faixas: [
      { arquivo: 'Kool Kats', descricao: 'Swing para estalar os dedos.' },
      { arquivo: 'Night on the Docks - Sax', descricao: 'Saxofone, neblina e o porto à noite.' },
      { arquivo: 'Backbay Lounge', descricao: 'Trilha oficial do happy hour.' },
      { arquivo: 'Smooth Lovin', descricao: 'Soul lento para ouvir a dois.' },
      { arquivo: 'Rollin at 5', descricao: 'Cinco da tarde, expediente acabando.' },
    ],
  },
  {
    email: 'pixelnave@nextune.com', nome: 'Pixel Nave', nomeArtistico: 'Pixel Nave', premium: true,
    bio: 'Eletrônica feita no quarto, com sintetizador e um teclado de 2004.',
    generos: ['Eletrônica'], cores: ['#00f260', '#0575e6'],
    links: { youtubeUrl: 'https://youtube.com/', spotifyUrl: 'https://open.spotify.com/' },
    faixas: [
      { arquivo: 'Voxel Revolution', descricao: 'Feita em cima de sons de jogos antigos.' },
      { arquivo: 'EDM Detection Mode', descricao: 'O drop chega e não tem volta.' },
      { arquivo: 'Raving Energy', descricao: 'Pra pista às 3 da manhã.' },
      { arquivo: 'Itty Bitty 8 Bit', descricao: 'Chiptune de 8 bits, nostalgia pura.' },
    ],
  },
  {
    email: 'mel@nextune.com', nome: 'Mel Andrade', nomeArtistico: 'Mel Andrade',
    bio: 'Pop ensolarado de Recife.',
    generos: ['Pop', 'Indie'], cores: ['#f9d423', '#ff4e50'],
    links: { instagramUrl: 'https://instagram.com/', spotifyUrl: 'https://open.spotify.com/' },
    faixas: [
      { arquivo: 'Happy Alley', descricao: 'A mais feliz do meu primeiro EP.' },
      { arquivo: 'Life of Riley', descricao: 'Sobre aproveitar a vida sem culpa.' },
      { arquivo: 'Wholesome', descricao: 'Abraço em forma de música.' },
      { arquivo: 'Cheery Monday', descricao: 'Prova de que segunda-feira pode ser boa.' },
    ],
  },
  {
    email: 'lofi@nextune.com', nome: 'Lofi da Madrugada', nomeArtistico: 'Lofi da Madrugada',
    bio: 'Beats para estudar, relaxar e dormir.',
    generos: ['Lo-fi', 'Jazz'], cores: ['#355c7d', '#c06c84'],
    links: { youtubeUrl: 'https://youtube.com/' },
    faixas: [
      { arquivo: 'Lobby Time', descricao: 'Pra estudar sem distração.' },
      { arquivo: 'Dreamer', descricao: 'Ouça de olhos fechados.' },
      { arquivo: 'Daily Beetle', descricao: 'Batida simples pro dia render.' },
      { arquivo: 'Peaceful Desolation', descricao: 'Silêncio bonito de madrugada.' },
    ],
  },
  {
    email: 'groove@nextune.com', nome: 'Groove Coletivo', nomeArtistico: 'Groove Coletivo',
    bio: 'Big band de funk e disco. Metais, cordas e pista.',
    generos: ['Funk', 'R&B'], cores: ['#ee0979', '#ff6a00'],
    links: { instagramUrl: 'https://instagram.com/', youtubeUrl: 'https://youtube.com/' },
    faixas: [
      { arquivo: 'Funkorama', descricao: 'Metais na cara e baixo suingado.' },
      { arquivo: 'Disco Medusae', descricao: 'Disco anos 70 com cara de hoje.' },
      { arquivo: 'Groove Grove', descricao: 'Impossível ficar parado.' },
      { arquivo: 'Stringed Disco', descricao: 'Orquestra de cordas indo pra pista.' },
    ],
  },
];

/** Ouvintes: curtem, salvam, seguem e comentam conforme os gêneros favoritos. */
export const OUVINTES = [
  { email: 'ana@nextune.com', nome: 'Ana Clara', bio: 'Playlist pra tudo.', generos: ['Pop', 'Indie', 'MPB'] },
  { email: 'bruno@nextune.com', nome: 'Bruno Lima', bio: 'Rock até o fim.', generos: ['Rock', 'Metal', 'Blues'] },
  { email: 'carla@nextune.com', nome: 'Carla Souza', bio: 'Jazz, café e livro.', generos: ['Jazz', 'Lo-fi', 'Clássica'] },
  { email: 'diego@nextune.com', nome: 'Diego Martins', bio: 'DJ nas horas vagas.', generos: ['Eletrônica', 'Funk', 'Hip Hop'] },
  { email: 'elisa@nextune.com', nome: 'Elisa Ferreira', bio: 'Estudante de música. Piano desde os 7.', generos: ['Clássica', 'Jazz', 'MPB'] },
  { email: 'felipe@nextune.com', nome: 'Felipe Costa', bio: 'Ouço de tudo um pouco.', generos: ['Rock', 'Eletrônica', 'Pop'] },
  { email: 'gabi@nextune.com', nome: 'Gabi Nunes', bio: 'Lo-fi pra estudar e R&B pra viver.', generos: ['Lo-fi', 'Indie', 'R&B'] },
  { email: 'henrique@nextune.com', nome: 'Henrique Alves', bio: 'Colecionador de vinil.', generos: ['Blues', 'Jazz', 'Funk'] },
  { email: 'julia@nextune.com', nome: 'Júlia Rocha', bio: 'Caçadora de artistas novos.', generos: ['Indie', 'Pop', 'Eletrônica'] },
];

/**
 * Mais 40 ouvintes gerados (nome + sobrenome), só para dar volume às estatísticas dos artistas:
 * eles veem, ouvem, curtem, pulam, seguem e clicam de acordo com 2 ou 3 gêneros favoritos.
 */
const NOMES = ['Lucas', 'Mariana', 'Pedro', 'Beatriz', 'Rafael', 'Larissa', 'Thiago', 'Camila', 'Gustavo', 'Isabela',
  'Matheus', 'Fernanda', 'Leonardo', 'Amanda', 'Vinícius', 'Letícia', 'Rodrigo', 'Natália', 'André', 'Bianca'];
const SOBRENOMES = ['Silva', 'Santos', 'Oliveira', 'Pereira'];
const GENEROS_OUVINTES = ['Pop', 'Rock', 'Jazz', 'Eletrônica', 'Lo-fi', 'Funk', 'Indie', 'Blues', 'Clássica', 'R&B', 'Metal', 'Hip Hop', 'MPB'];
const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const OUVINTES_EXTRAS = NOMES.flatMap((nome, i) =>
  [SOBRENOMES[i % 4], SOBRENOMES[(i + 1) % 4]].map((sobrenome, j) => {
    const k = i * 2 + j;
    const generos = [GENEROS_OUVINTES[k % 13], GENEROS_OUVINTES[(k * 5 + 3) % 13], GENEROS_OUVINTES[(k * 7 + 1) % 13]];
    return {
      email: `${semAcento(nome)}.${semAcento(sobrenome)}@nextune.com`,
      nome: `${nome} ${sobrenome}`,
      generos: [...new Set(generos)].slice(0, 2 + (k % 2)),
    };
  }),
);

/**
 * Amizades [quem pede, quem recebe, aceita?]. As não aceitas ficam como pedido pendente.
 * Amigos veem as curtidas uns dos outros e o selo "Fulano curtiu" no feed.
 */
export const AMIZADES = [
  ['ana@nextune.com', 'julia@nextune.com', true],
  ['ana@nextune.com', 'gabi@nextune.com', true],
  ['ana@nextune.com', 'felipe@nextune.com', true],
  ['bruno@nextune.com', 'felipe@nextune.com', true],
  ['bruno@nextune.com', 'henrique@nextune.com', true],
  ['carla@nextune.com', 'elisa@nextune.com', true],
  ['carla@nextune.com', 'gabi@nextune.com', true],
  ['diego@nextune.com', 'felipe@nextune.com', true],
  ['diego@nextune.com', 'julia@nextune.com', true],
  ['elisa@nextune.com', 'henrique@nextune.com', true],
  ['gabi@nextune.com', 'julia@nextune.com', true],
  ['henrique@nextune.com', 'carla@nextune.com', true],
  ['luna@nextune.com', 'mel@nextune.com', true],
  ['kaio@nextune.com', 'diego@nextune.com', true],
  ['julia@nextune.com', 'bruno@nextune.com', false],
  ['elisa@nextune.com', 'ana@nextune.com', false],
];

/** Comentários usados no sorteio: gerais e por gênero. */
export const COMENTARIOS = {
  geral: [
    'Que trecho! Fui direto ouvir a completa.',
    'Já salvei, vai pra minha playlist.',
    'Achei por acaso no feed e não consigo parar de ouvir.',
    'Essa merece muito mais curtidas.',
    'Alguém mais repetiu umas 10 vezes?',
    'Produção impecável.',
    'Que descoberta boa!',
    'Manda mais músicas assim, por favor.',
    'Já virei fã.',
    'Esse finalzinho do trecho me pegou.',
    'Mostrei pra todo mundo aqui de casa.',
    'Quando sai o álbum?',
  ],
  'Clássica': ['Que interpretação delicada.', 'Me arrepiei no começo.', 'Clássico nunca envelhece.'],
  'Rock': ['Isso é rock de verdade!', 'Esse riff é absurdo.', 'Bora fazer show na minha cidade!'],
  'Metal': ['Pesado demais, amei.', 'Bateria insana.', 'Meu pescoço doeu só de ouvir.'],
  'Blues': ['Que guitarra chorada.', 'Blues bom é assim, sem pressa.'],
  'Jazz': ['Que swing!', 'Perfeita pra um fim de tarde.', 'Esse piano está lindo demais.'],
  'R&B': ['Voz e groove na medida.', 'Ouvindo no repeat.'],
  'Eletrônica': ['O drop é perfeito.', 'Toca isso na balada, DJ!', 'Que sintetizador lindo.'],
  'Pop': ['Grudou na cabeça.', 'Hit demais.', 'Fiquei o dia todo cantarolando.'],
  'Indie': ['Que vibe boa.', 'Lembrou um fim de tarde na praia.'],
  'Lo-fi': ['Perfeita pra estudar.', 'Me acalmou na hora.', 'Deixei tocando a madrugada toda.'],
  'Funk': ['Que groove!', 'Esse baixo!', 'Impossível ficar parado.'],
  'Hip Hop': ['Beat pesado, quero rimar em cima.', 'Batida limpa demais.'],
  'MPB': ['Que bonito!', 'Cheiro de Brasil.'],
};

/** Algumas denúncias pendentes para a tela de administração. */
export const DENUNCIAS = [
  { autor: 'bruno@nextune.com', faixa: 'Fluffing a Duck', motivo: 'Spam', descricao: 'Parece conta de teste postando qualquer coisa.' },
  { autor: 'carla@nextune.com', faixa: 'Rhinoceros', motivo: 'Conteúdo impróprio', descricao: 'Capa com imagem estranha.' },
  { autor: 'diego@nextune.com', faixa: 'Itty Bitty 8 Bit', motivo: 'Direitos autorais', descricao: 'Acho que esse trecho é de um jogo antigo.' },
];
