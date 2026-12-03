// Espelha os DTOs do backend (ver backend/API.md). Datas chegam como string ISO-8601.

export interface Genero {
  id: number;
  nome: string;
}

export interface Usuario {
  id: string;
  nome: string;
  email?: string | null; // só vem no perfil próprio (/usuarios/me)
  fotoPerfil: string | null;
  capaPerfil: string | null; // imagem de fundo do perfil
  bio: string | null;
  dataCriacao: string;
}

export interface ArtistaResumo {
  id: string;
  nomeArtistico: string;
  premium: boolean; // mostra o selo de verificado
}

export interface Post {
  id: string;
  titulo: string;
  descricao: string | null;
  arquivoAudio: string; // caminho: /uploads/audio/x.mp3
  capa: string; // caminho: /uploads/capas/x.jpg
  linkMusica: string;
  dataPublicacao: string;
  artista: ArtistaResumo;
  generos: Genero[];
  totalCurtidas: number;
  totalComentarios: number;
}

export interface Preferencia {
  generoId: number;
  genero: string;
  pontuacao: number;
}

export interface InteracaoRequest {
  postId: string;
  curtido?: boolean;
  salvo?: boolean;
  pulou?: boolean;
  segundosOuvidos?: number;
}

export interface Interacao {
  postId: string;
  curtido: boolean;
  salvo: boolean;
  pulou: boolean;
  segundosOuvidos: number;
}

export interface Seguidores {
  total: number;
  seguindo: boolean;
}

export interface Pagina<T> {
  conteudo: T[];
  pagina: number;
  tamanho: number;
  totalElementos: number;
  totalPaginas: number;
}

export interface ErroApi {
  timestamp: string;
  status: number;
  erro: string;
  mensagem: string;
  campos?: Record<string, string>;
}

export interface Artista {
  id: string;
  usuarioId: string;
  nomeArtistico: string;
  instagramUrl: string | null;
  spotifyUrl: string | null;
  youtubeUrl: string | null;
  fotoPerfil: string | null; // do usuário dono do perfil de artista
  capaPerfil: string | null;
  premium: boolean;
  premiumDesde: string | null;
}

/** Cliques que viram estatística para o artista (POST /eventos). */
export type TipoEvento = 'PERFIL' | 'MUSICA_COMPLETA' | 'SPOTIFY' | 'YOUTUBE' | 'INSTAGRAM';

export interface Estatisticas {
  totais: {
    visualizacoes: number;
    curtidas: number;
    salvos: number;
    pulos: number;
    comentarios: number;
    mediaSegundosOuvidos: number;
    visitasAoPerfil: number;
    taxaDeConversao: number; // 0 a 1
    cliquesMusicaCompleta: number;
    cliquesSpotify: number;
    cliquesYoutube: number;
    cliquesInstagram: number;
    seguidores: number;
  };
  musicas: {
    id: string;
    titulo: string;
    capa: string;
    visualizacoes: number;
    curtidas: number;
    salvos: number;
    pulos: number;
    mediaSegundosOuvidos: number;
    comentarios: number;
    visitasAoPerfil: number;
    cliquesMusicaCompleta: number;
  }[];
  ultimosDias: { dia: string; visualizacoes: number }[];
}

export interface UsuarioPublico {
  id: string;
  nome: string;
  fotoPerfil: string | null;
  capaPerfil: string | null;
  bio: string | null;
  dataCriacao: string;
}

/** Situação da amizade com outro usuário, do ponto de vista de quem está logado. */
export type StatusAmizade = 'NENHUM' | 'PEDIDO_ENVIADO' | 'PEDIDO_RECEBIDO' | 'AMIGOS';

export interface Amigo {
  id: string;
  nome: string;
  fotoPerfil: string | null;
  bio: string | null;
  status: StatusAmizade;
}

/** "Fulano curtiu": um amigo que curtiu um post. */
export interface CurtidaDeAmigo {
  postId: string;
  usuarioId: string;
  nome: string;
  fotoPerfil: string | null;
}

export interface Autor {
  id: string;
  nome: string;
  fotoPerfil: string | null;
}

export interface Comentario {
  id: string;
  postId: string;
  autor: Autor;
  conteudo: string;
  dataComentario: string;
}

export type DenunciaStatus = 'PENDENTE' | 'ANALISADA' | 'RESOLVIDA';

export interface Denuncia {
  id: string;
  usuarioId: string;
  postId: string | null;
  artistaId: string | null;
  motivo: string;
  descricao: string | null;
  status: DenunciaStatus;
  dataDenuncia: string;
}

export interface DenunciaRequest {
  postId?: string;
  artistaId?: string;
  motivo: string;
  descricao?: string;
}

/** Atualização parcial do perfil: ausente = mantém, "" = apaga (bio, fotoPerfil). */
export interface PerfilUpdate {
  nome?: string;
  bio?: string;
  fotoPerfil?: string;
}

export interface ArtistaWrite {
  nomeArtistico: string;
  instagramUrl: string | null;
  spotifyUrl: string | null;
  youtubeUrl: string | null;
}

export interface PostUpdate {
  titulo?: string;
  descricao?: string;
  linkMusica?: string;
  generoIds?: number[];
}
