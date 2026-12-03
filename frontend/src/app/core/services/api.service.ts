import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import {
  Amigo, Artista, ArtistaWrite, Comentario, CurtidaDeAmigo, Estatisticas, TipoEvento, Denuncia, DenunciaRequest, DenunciaStatus, Genero, Interacao,
  InteracaoRequest, Pagina, PerfilUpdate, Post, PostUpdate, Preferencia, Seguidores, Usuario, UsuarioPublico,
} from '../models/api.models';

/** Chamadas à API do Nextune. Autenticação e headers ficam por conta do authInterceptor. */
/** Abas da tela inicial (parâmetro ?aba= do GET /feed). */
export type AbaFeed = 'para-voce' | 'em-alta' | 'inscricoes' | 'recentes';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  /** Arquivos vêm como caminho (/uploads/...); a URL completa é apiUrl + caminho. */
  midiaUrl(caminho: string | null | undefined): string | null {
    if (!caminho) return null;
    return /^https?:\/\//.test(caminho) ? caminho : `${this.base}${caminho}`;
  }

  private pagina(pagina: number, tamanho = 20): HttpParams {
    return new HttpParams().set('pagina', pagina).set('tamanho', tamanho);
  }

  // ----- usuário -----
  atualizarPerfil(corpo: PerfilUpdate) {
    return this.http.put<Usuario>(`${this.base}/usuarios/me`, corpo);
  }

  atualizarFoto(foto: File) {
    const form = new FormData();
    form.append('foto', foto);
    return this.http.post<Usuario>(`${this.base}/usuarios/me/foto`, form);
  }

  atualizarCapaPerfil(capa: File) {
    const form = new FormData();
    form.append('capa', capa);
    return this.http.post<Usuario>(`${this.base}/usuarios/me/capa`, form);
  }

  removerCapaPerfil() {
    return this.http.delete<Usuario>(`${this.base}/usuarios/me/capa`);
  }

  /** Fundo do topo do perfil: a capa com um degradê escuro por cima (para o texto continuar legível). */
  fundoDeCapa(caminho: string | null | undefined): string | null {
    const url = this.midiaUrl(caminho);
    return url ? `linear-gradient(180deg, rgba(8, 8, 11, .15) 0%, rgba(17, 17, 23, .7) 70%, rgb(17, 17, 23) 100%), url("${url}")` : null;
  }

  usuarioPublico(id: string) {
    return this.http.get<UsuarioPublico>(`${this.base}/usuarios/${id}`);
  }

  seguindo(pagina: number) {
    return this.http.get<Pagina<Artista>>(`${this.base}/usuarios/me/seguindo`, { params: this.pagina(pagina) });
  }

  // ----- artista -----
  meuArtista() {
    return this.http.get<Artista>(`${this.base}/artistas/me`);
  }

  artista(id: string) {
    return this.http.get<Artista>(`${this.base}/artistas/${id}`);
  }

  ativarArtista(corpo: ArtistaWrite) {
    return this.http.post<Artista>(`${this.base}/artistas/ativar`, corpo);
  }

  atualizarArtista(corpo: Partial<ArtistaWrite>) {
    return this.http.put<Artista>(`${this.base}/artistas/me`, corpo);
  }

  seguidores(artistaId: string) {
    return this.http.get<Seguidores>(`${this.base}/artistas/${artistaId}/seguidores`);
  }

  seguir(artistaId: string) {
    return this.http.put<void>(`${this.base}/artistas/${artistaId}/seguir`, null);
  }

  deixarDeSeguir(artistaId: string) {
    return this.http.delete<void>(`${this.base}/artistas/${artistaId}/seguir`);
  }

  // ----- gêneros e preferências -----
  generos() {
    return this.http.get<Genero[]>(`${this.base}/generos`);
  }

  minhasPreferencias() {
    return this.http.get<Preferencia[]>(`${this.base}/preferencias/me`);
  }

  definirPreferencias(generoIds: number[]) {
    return this.http.put<unknown>(`${this.base}/preferencias/me`, { generoIds });
  }

  // ----- posts -----
  post(id: string) {
    return this.http.get<Post>(`${this.base}/posts/${id}`);
  }

  criarPost(form: FormData) {
    return this.http.post<Post>(`${this.base}/posts`, form);
  }

  atualizarPost(id: string, corpo: PostUpdate) {
    return this.http.put<Post>(`${this.base}/posts/${id}`, corpo);
  }

  atualizarCapa(id: string, capa: File) {
    const form = new FormData();
    form.append('capa', capa);
    return this.http.put<Post>(`${this.base}/posts/${id}/capa`, form);
  }

  removerPost(id: string) {
    return this.http.delete<void>(`${this.base}/posts/${id}`);
  }

  meusPosts(pagina: number) {
    return this.http.get<Pagina<Post>>(`${this.base}/artistas/me/posts`, { params: this.pagina(pagina) });
  }

  postsDoArtista(artistaId: string, pagina: number) {
    return this.http.get<Pagina<Post>>(`${this.base}/artistas/${artistaId}/posts`, { params: this.pagina(pagina) });
  }

  // ----- feed e interações -----
  // ----- premium e estatísticas -----
  /** Plano Premium de demonstração: ativa na hora, sem cobrança. */
  assinarPremium() {
    return this.http.post<Artista>(`${this.base}/artistas/me/premium`, null);
  }

  cancelarPremium() {
    return this.http.delete<Artista>(`${this.base}/artistas/me/premium`);
  }

  estatisticas() {
    return this.http.get<Estatisticas>(`${this.base}/artistas/me/estatisticas`);
  }

  /** Registra um clique para as estatísticas do artista. Não espera resposta e ignora erros. */
  registrarEvento(tipo: TipoEvento, alvo: { postId?: string; artistaId?: string }): void {
    this.http.post<void>(`${this.base}/eventos`, { tipo, ...alvo }).subscribe({ error: () => {} });
  }

  // ----- amigos -----
  amigos() {
    return this.http.get<Amigo[]>(`${this.base}/amigos`);
  }

  pedidosDeAmizade() {
    return this.http.get<Amigo[]>(`${this.base}/amigos/pedidos`);
  }

  pedidosEnviados() {
    return this.http.get<Amigo[]>(`${this.base}/amigos/enviados`);
  }

  buscarPessoas(texto: string) {
    return this.http.get<Amigo[]>(`${this.base}/amigos/buscar`, { params: { q: texto } });
  }

  amizade(usuarioId: string) {
    return this.http.get<Amigo>(`${this.base}/amigos/${usuarioId}`);
  }

  /** Envia o pedido (ou aceita, se a outra pessoa já tinha pedido). */
  adicionarAmigo(usuarioId: string) {
    return this.http.put<Amigo>(`${this.base}/amigos/${usuarioId}`, null);
  }

  /** Desfaz a amizade, cancela o pedido enviado ou recusa o recebido. */
  removerAmigo(usuarioId: string) {
    return this.http.delete<void>(`${this.base}/amigos/${usuarioId}`);
  }

  curtidasDoAmigo(usuarioId: string, pagina: number) {
    return this.http.get<Pagina<Post>>(`${this.base}/amigos/${usuarioId}/curtidas`, { params: this.pagina(pagina) });
  }

  amigosQueCurtiram(postIds: string[]) {
    return this.http.get<CurtidaDeAmigo[]>(`${this.base}/amigos/curtiram`, { params: { posts: postIds.join(',') } });
  }

  feed(limite: number, excluir: string[], aba: AbaFeed = 'para-voce') {
    let params = new HttpParams().set('aba', aba).set('limite', limite);
    if (excluir.length > 0) params = params.set('excluir', excluir.join(','));
    return this.http.get<Post[]>(`${this.base}/feed`, { params });
  }

  interagir(req: InteracaoRequest) {
    return this.http.post<Interacao>(`${this.base}/interacoes`, req);
  }

  curtidas(pagina: number) {
    return this.http.get<Pagina<Post>>(`${this.base}/interacoes/curtidas`, { params: this.pagina(pagina) });
  }

  salvos(pagina: number) {
    return this.http.get<Pagina<Post>>(`${this.base}/interacoes/salvos`, { params: this.pagina(pagina) });
  }

  // ----- comentários -----
  comentarios(postId: string, pagina: number) {
    return this.http.get<Pagina<Comentario>>(`${this.base}/posts/${postId}/comentarios`, {
      params: this.pagina(pagina),
    });
  }

  comentar(postId: string, conteudo: string) {
    return this.http.post<Comentario>(`${this.base}/posts/${postId}/comentarios`, { conteudo });
  }

  removerComentario(id: string) {
    return this.http.delete<void>(`${this.base}/comentarios/${id}`);
  }

  // ----- denúncias -----
  denunciar(corpo: DenunciaRequest) {
    return this.http.post<Denuncia>(`${this.base}/denuncias`, corpo);
  }

  denuncias(status: DenunciaStatus | null, pagina: number) {
    let params = this.pagina(pagina);
    if (status) params = params.set('status', status);
    return this.http.get<Pagina<Denuncia>>(`${this.base}/admin/denuncias`, { params });
  }

  atualizarStatusDenuncia(id: string, status: DenunciaStatus) {
    return this.http.patch<Denuncia>(`${this.base}/admin/denuncias/${id}/status`, { status });
  }
}
