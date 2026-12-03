import {
  ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit,
  computed, effect, inject, signal, viewChild, viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { CurtidaDeAmigo, InteracaoRequest, Post, Seguidores } from '../../core/models/api.models';
import { AbaFeed, ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { mensagemDeErro } from '../../core/util/erros';
import { Avatar } from '../../shared/components/avatar';
import { SeloPremium } from '../../shared/components/selo-premium';
import { ComentariosPainel } from '../../shared/components/comentarios-painel';
import { DenunciaDialogo } from '../../shared/components/denuncia-dialogo';
import { Icone } from '../../shared/components/icone';

const POR_LOTE = 10;
const CARREGAR_QUANDO_FALTAREM = 3;
const FRACAO_CONSIDERADA_OUVIDA = 0.8; // ouviu 80% e saiu = não conta como "pulou"
const JANELA_EXCLUIR = 100; // ids da fila enviados em ?excluir= (a API aceita até 200)
const FRACAO_VISIVEL = 0.6; // o card vira o "ativo" quando 60% dele aparece
const SEGUNDOS_ANUNCIO = 4; // o anúncio segura a rolagem por esse tempo na primeira vez que aparece

/**
 * Feed vertical estilo TikTok. A rolagem usa scroll-snap (um card por vez); um IntersectionObserver
 * descobre qual card está na tela, toca o áudio dele e registra a interação do card que saiu.
 */
@Component({
  selector: 'app-feed-page',
  imports: [Icone, Avatar, SeloPremium, RouterLink, ComentariosPainel, DenunciaDialogo],
  templateUrl: './feed-page.html',
  styleUrl: './feed-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'aoTeclar($event)' },
})
export class FeedPage implements OnInit, OnDestroy {
  protected readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  /** Anúncio do Premium a cada 10 músicas, menos para quem já é artista Premium. */
  protected readonly mostrarAnuncios = computed(() => !this.auth.artista()?.premium);
  /** Anúncio na tela (índice do post que vem antes dele) ou null. */
  protected readonly anuncioAtivo = signal<number | null>(null);
  /** Segundos que faltam para liberar a rolagem no anúncio (0 = livre). */
  protected readonly travado = signal(0);
  private readonly anunciosVistos = new Set<number>();
  private cronometroAnuncio?: ReturnType<typeof setInterval>;

  private readonly audioRef = viewChild.required<ElementRef<HTMLAudioElement>>('audio');
  private readonly cards = viewChildren<ElementRef<HTMLElement>>('card');
  private readonly anuncios = viewChildren<ElementRef<HTMLElement>>('anuncio');

  protected readonly posts = signal<Post[]>([]);
  /** Amigos que curtiram cada post (postId -> amigos), para o selo "Fulano curtiu". */
  protected readonly amigosCurtiram = signal<Record<string, CurtidaDeAmigo[]>>({});
  protected readonly indiceAtivo = signal(0);
  protected readonly carregando = signal(false);
  protected readonly fim = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly tocando = signal(false);
  protected readonly progresso = signal(0);
  protected readonly mudo = signal(false);
  protected readonly curtidos = signal<Record<string, boolean>>({});
  protected readonly salvos = signal<Record<string, boolean>>({});
  protected readonly seguidores = signal<Record<string, Seguidores>>({});
  protected readonly comentariosDe = signal<Post | null>(null); // gaveta de comentários aberta para este post
  protected readonly denunciando = signal<Post | null>(null);
  protected readonly coracaoEm = signal<string | null>(null); // post que está mostrando o coração do duplo clique

  // abas da tela inicial
  protected readonly abas: { valor: AbaFeed; rotulo: string }[] = [
    { valor: 'para-voce', rotulo: 'Para você' },
    { valor: 'em-alta', rotulo: 'Em alta' },
    { valor: 'inscricoes', rotulo: 'Inscrições' },
    { valor: 'recentes', rotulo: 'Recentes' },
  ];
  protected readonly aba = signal<AbaFeed>('para-voce');
  /** Nas abas que mostram músicas já vistas, guarda quem já estava curtido ao abrir (para o contador não somar 2x). */
  private readonly curtidosNaCarga = signal<Record<string, boolean>>({});
  /** Comentários feitos/apagados nesta sessão, somados ao total que veio da API. */
  private readonly ajusteComentarios = signal<Record<string, number>>({});
  private readonly estadoCarregado = new Set<string>();

  private readonly observador: IntersectionObserver;
  private idAtivo: string | null = null;
  private maxOuvido = 0; // maior posição (s) alcançada no card atual
  private proximo: HTMLAudioElement | null = null; // só para pré-carregar a próxima faixa

  constructor() {
    this.observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting && e.intersectionRatio >= FRACAO_VISIVEL) {
            const alvo = e.target as HTMLElement;
            if (alvo.dataset['anuncio']) this.mostrarAnuncio(Number(alvo.dataset['depois']), alvo);
            else this.ativar(Number(alvo.dataset['indice']));
          }
        }
      },
      { threshold: [FRACAO_VISIVEL] },
    );

    // Cards novos (lotes seguintes) passam a ser observados; observar de novo o mesmo elemento é inofensivo.
    effect(() => {
      for (const card of this.cards()) this.observador.observe(card.nativeElement);
      for (const anuncio of this.anuncios()) this.observador.observe(anuncio.nativeElement);
    });
  }

  ngOnInit(): void {
    void this.carregarMais();
  }

  ngOnDestroy(): void {
    this.observador.disconnect();
    clearInterval(this.cronometroAnuncio);
    this.encerrarAtual(); // registra o card que estava na tela ao sair do feed
    this.audioRef().nativeElement.pause();
    this.proximo = null;
  }

  // ---------- carregamento ----------

  protected async carregarMais(): Promise<void> {
    if (this.carregando() || this.fim()) return;
    this.carregando.set(true);
    this.erro.set(null);
    try {
      // No "Para você" a API já esconde o que foi visto; nas outras abas mandamos tudo o que já está na tela.
      const aba = this.aba();
      const excluir = (aba === 'para-voce' ? this.posts().slice(-JANELA_EXCLUIR) : this.posts()).map((p) => p.id);
      const novos = await firstValueFrom(this.api.feed(POR_LOTE, excluir, aba));
      if (aba !== this.aba()) return; // trocou de aba enquanto carregava
      const existentes = new Set(this.posts().map((p) => p.id));
      const unicos = novos.filter((p) => !existentes.has(p.id));
      if (unicos.length === 0) this.fim.set(true);
      this.posts.update((lista) => [...lista, ...unicos]);
      void this.carregarAmigosQueCurtiram(unicos);
    } catch (e) {
      this.erro.set(mensagemDeErro(e).geral);
    } finally {
      this.carregando.set(false);
    }
  }

  /** Troca a aba da tela inicial: para a música atual e recomeça a fila. */
  protected trocarAba(aba: AbaFeed): void {
    if (aba === this.aba()) return;
    this.encerrarAtual();
    this.audioRef().nativeElement.pause();
    this.idAtivo = null;
    this.aba.set(aba);
    this.posts.set([]);
    this.indiceAtivo.set(0);
    this.progresso.set(0);
    this.fim.set(false);
    this.erro.set(null);
    this.comentariosDe.set(null);
    this.carregando.set(false);
    void this.carregarMais();
  }

  /** Nas abas de navegação a música pode já ter sido curtida/salva: busca o estado real uma vez. */
  /** Busca, de uma vez para o lote todo, quais amigos curtiram cada música. */
  private async carregarAmigosQueCurtiram(posts: Post[]): Promise<void> {
    if (posts.length === 0) return;
    try {
      const curtidas = await firstValueFrom(this.api.amigosQueCurtiram(posts.map((p) => p.id)));
      const porPost: Record<string, CurtidaDeAmigo[]> = {};
      for (const c of curtidas) (porPost[c.postId] ??= []).push(c);
      this.amigosCurtiram.update((m) => ({ ...m, ...porPost }));
    } catch {
      // o selo é só um extra: se falhar, o feed segue normal
    }
  }

  /** "Ana curtiu", "Ana e Bruno curtiram" ou "Ana e mais 3 amigos curtiram" (só o primeiro nome). */
  protected textoAmigos(amigos: CurtidaDeAmigo[]): string {
    const nomes = amigos.map((a) => a.nome.split(' ')[0]);
    if (nomes.length === 1) return `${nomes[0]} curtiu`;
    if (nomes.length === 2) return `${nomes[0]} e ${nomes[1]} curtiram`;
    return `${nomes[0]} e mais ${nomes.length - 1} amigos curtiram`;
  }

  private async carregarEstado(post: Post): Promise<void> {
    if (this.aba() === 'para-voce' || this.estadoCarregado.has(post.id)) return;
    this.estadoCarregado.add(post.id);
    try {
      const estado = await firstValueFrom(this.api.interagir({ postId: post.id }));
      this.curtidosNaCarga.update((m) => ({ ...m, [post.id]: estado.curtido }));
      this.curtidos.update((m) => ({ ...m, [post.id]: estado.curtido }));
      this.salvos.update((m) => ({ ...m, [post.id]: estado.salvo }));
    } catch {
      this.estadoCarregado.delete(post.id);
    }
  }

  // ---------- card ativo ----------

  private ativar(indice: number): void {
    const post = this.posts()[indice];
    if (!post || post.id === this.idAtivo) return;
    this.anuncioAtivo.set(null);

    this.encerrarAtual();
    this.idAtivo = post.id;
    this.indiceAtivo.set(indice);
    if (this.comentariosDe()) this.comentariosDe.set(post); // gaveta acompanha a música da tela
    this.tocar(post);
    this.prepararProximo(indice + 1);
    void this.carregarSeguidores(post);
    void this.carregarEstado(post);

    if (indice >= this.posts().length - CARREGAR_QUANDO_FALTAREM) void this.carregarMais();
  }

  /** Anúncio na tela: encerra a música que estava tocando (a próxima volta a tocar ao rolar). */
  private mostrarAnuncio(depois: number, elemento: HTMLElement): void {
    this.anuncioAtivo.set(depois);
    if (this.idAtivo !== null) {
      this.encerrarAtual();
      this.idAtivo = null;
      this.audioRef().nativeElement.pause();
    }
    // Na primeira vez, para exatamente no anúncio (mesmo com o embalo da rolagem) e segura uns segundos.
    if (this.anunciosVistos.has(depois)) return;
    this.anunciosVistos.add(depois);
    elemento.scrollIntoView({ block: 'center' });
    this.travado.set(SEGUNDOS_ANUNCIO);
    clearInterval(this.cronometroAnuncio);
    this.cronometroAnuncio = setInterval(() => {
      this.travado.update((s) => s - 1);
      if (this.travado() <= 0) clearInterval(this.cronometroAnuncio);
    }, 1000);
  }

  /** Há anúncio logo depois do post deste índice? (a cada 10 músicas) */
  private temAnuncioDepois(indice: number): boolean {
    return this.mostrarAnuncios() && indice >= 0 && (indice + 1) % 10 === 0 && indice < this.posts().length;
  }

  private irParaAnuncio(depois: number): void {
    this.anuncios()
      .find((a) => a.nativeElement.dataset['depois'] === String(depois))
      ?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /** Setas e teclado: próximo/anterior passando também pelos anúncios. */
  protected irParaProximo(): void {
    if (this.travado() > 0) return;
    const anuncio = this.anuncioAtivo();
    if (anuncio !== null) return this.irPara(anuncio + 1);
    const i = this.indiceAtivo();
    if (this.temAnuncioDepois(i)) return this.irParaAnuncio(i);
    this.irPara(i + 1);
  }

  protected irParaAnterior(): void {
    if (this.travado() > 0) return;
    const anuncio = this.anuncioAtivo();
    if (anuncio !== null) return this.irPara(anuncio);
    const i = this.indiceAtivo();
    if (this.temAnuncioDepois(i - 1)) return this.irParaAnuncio(i - 1);
    this.irPara(i - 1);
  }

  private tocar(post: Post): void {
    const url = this.api.midiaUrl(post.arquivoAudio);
    if (!url) return;
    const audio = this.audioRef().nativeElement;
    this.maxOuvido = 0;
    this.progresso.set(0);
    audio.src = url;
    audio.muted = this.mudo();
    // Se o navegador bloquear o autoplay, o card mostra o ícone de play e um clique resolve.
    audio.play().catch(() => undefined);
  }

  private prepararProximo(indice: number): void {
    const url = this.api.midiaUrl(this.posts()[indice]?.arquivoAudio);
    this.proximo = null;
    if (!url) return;
    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = url;
    this.proximo = audio;
  }

  /**
   * Registra o que aconteceu com o card que está saindo da tela. Rolar para a próxima sem curtir/salvar
   * e sem ter ouvido quase tudo = "pulou" (senão o card voltaria no próximo feed).
   */
  private encerrarAtual(): void {
    const post = this.posts().find((p) => p.id === this.idAtivo);
    if (!post) return;

    const audio = this.audioRef().nativeElement;
    const duracao = Number.isFinite(audio.duration) ? audio.duration : 0;
    const interagiu = !!this.curtidos()[post.id] || !!this.salvos()[post.id];
    const ouviuBastante = duracao > 0 && this.maxOuvido >= duracao * FRACAO_CONSIDERADA_OUVIDA;

    this.api
      .interagir({
        postId: post.id,
        pulou: !interagiu && !ouviuBastante,
        segundosOuvidos: Math.floor(this.maxOuvido),
      })
      .subscribe({ error: () => undefined });
  }

  // ---------- player ----------

  protected aoAtualizarTempo(): void {
    const audio = this.audioRef().nativeElement;
    if (audio.currentTime > this.maxOuvido) this.maxOuvido = audio.currentTime;
    this.progresso.set(audio.duration > 0 ? audio.currentTime / audio.duration : 0);
  }

  protected aoClicarCartao(indice: number): void {
    if (indice === this.indiceAtivo()) this.alternarReproducao();
  }

  protected alternarReproducao(): void {
    const audio = this.audioRef().nativeElement;
    if (audio.paused) audio.play().catch(() => undefined);
    else audio.pause();
  }

  protected alternarMudo(): void {
    this.mudo.update((v) => !v);
    this.audioRef().nativeElement.muted = this.mudo();
  }

  protected buscar(evento: MouseEvent, indice: number): void {
    evento.stopPropagation();
    if (indice !== this.indiceAtivo()) return;
    const audio = this.audioRef().nativeElement;
    if (!(audio.duration > 0)) return;
    const caixa = (evento.currentTarget as HTMLElement).getBoundingClientRect();
    const fracao = Math.min(Math.max((evento.clientX - caixa.left) / caixa.width, 0), 1);
    audio.currentTime = fracao * audio.duration;
  }

  protected irPara(indice: number): void {
    this.cards()[indice]?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // ---------- curtir, salvar, seguir ----------

  protected totalCurtidas(post: Post): number {
    return post.totalCurtidas + (this.curtidos()[post.id] ? 1 : 0) - (this.curtidosNaCarga()[post.id] ? 1 : 0);
  }

  protected totalComentarios(post: Post): number {
    return post.totalComentarios + (this.ajusteComentarios()[post.id] ?? 0);
  }

  protected contarComentario(postId: string, delta: number): void {
    this.ajusteComentarios.update((m) => ({ ...m, [postId]: (m[postId] ?? 0) + delta }));
  }

  protected alternarCurtida(post: Post): void {
    this.alternar(post, 'curtido');
  }

  /** Duplo clique no card: curte (nunca descurte) e mostra o coração grande, como no TikTok. */
  protected curtirDuploClique(post: Post): void {
    if (!this.curtidos()[post.id]) this.alternarCurtida(post);
    this.coracaoEm.set(post.id);
    setTimeout(() => this.coracaoEm.set(null), 800);
  }

  protected alternarSalvo(post: Post): void {
    this.alternar(post, 'salvo');
  }

  /** Atualiza a tela na hora e desfaz se a API recusar. */
  private alternar(post: Post, campo: 'curtido' | 'salvo'): void {
    const estado = campo === 'curtido' ? this.curtidos : this.salvos;
    const novo = !estado()[post.id];
    estado.update((m) => ({ ...m, [post.id]: novo }));

    const req: InteracaoRequest =
      campo === 'curtido' ? { postId: post.id, curtido: novo } : { postId: post.id, salvo: novo };
    this.api.interagir(req).subscribe({
      error: () => estado.update((m) => ({ ...m, [post.id]: !novo })),
    });
  }

  protected estaSeguindo(post: Post): boolean {
    return this.seguidores()[post.artista.id]?.seguindo ?? false;
  }

  private async carregarSeguidores(post: Post): Promise<void> {
    const id = post.artista.id;
    if (this.seguidores()[id]) return;
    try {
      const dados = await firstValueFrom(this.api.seguidores(id));
      this.seguidores.update((m) => ({ ...m, [id]: dados }));
    } catch {
      // sem o estado do "seguir" o botão só fica desabilitado; não atrapalha a música
    }
  }

  protected alternarSeguir(evento: Event, post: Post): void {
    evento.stopPropagation();
    const id = post.artista.id;
    const atual = this.seguidores()[id];
    if (!atual) return;

    const seguindo = !atual.seguindo;
    this.seguidores.update((m) => ({ ...m, [id]: { total: atual.total + (seguindo ? 1 : -1), seguindo } }));
    const chamada = seguindo ? this.api.seguir(id) : this.api.deixarDeSeguir(id);
    chamada.subscribe({ error: () => this.seguidores.update((m) => ({ ...m, [id]: atual })) });
  }

  // ---------- comentários e denúncia ----------

  protected alternarComentarios(post: Post): void {
    this.comentariosDe.update((atual) => (atual ? null : post));
  }

  // ---------- teclado ----------

  aoTeclar(e: KeyboardEvent): void {
    const alvo = e.target as HTMLElement | null;
    if (alvo?.closest('input, textarea, select, [contenteditable]')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (this.denunciando()) return; // a janela de denúncia cuida do próprio teclado

    if (this.anuncioAtivo() !== null && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; // no anúncio só navega
    const post = this.posts()[this.indiceAtivo()];
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this.irParaProximo();
        break;
      case 'ArrowUp':
        e.preventDefault();
        this.irParaAnterior();
        break;
      case ' ':
        if (alvo?.closest('button, a')) return; // espaço em botão já é um clique
        e.preventDefault();
        this.alternarReproducao();
        break;
      case 'l':
      case 'L':
        if (post) this.alternarCurtida(post);
        break;
      case 's':
      case 'S':
        if (post) this.alternarSalvo(post);
        break;
      case 'm':
      case 'M':
        this.alternarMudo();
        break;
      case 'c':
      case 'C':
        if (post) this.alternarComentarios(post);
        break;
      case 'Escape':
        this.comentariosDe.set(null);
        break;
    }
  }
}
