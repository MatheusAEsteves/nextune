import { ChangeDetectionStrategy, Component, OnDestroy, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Post } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { Icone } from './icone';
import { SeloPremium } from './selo-premium';

/**
 * Lista de faixas no estilo Spotify: #, capa, título/artista, gêneros, curtidas e comentários.
 * Passando o mouse, o número vira um play que toca o trecho ali mesmo (um áudio por vez).
 */
@Component({
  selector: 'app-post-lista',
  imports: [RouterLink, Icone, SeloPremium],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="lista" role="list">
      @if (posts().length > 0) {
        <div class="cabecalho" aria-hidden="true">
          <span>#</span><span>Título</span><span class="col-generos">Gêneros</span>
          <span class="col-curtidas"><app-icone nome="coracao" [tamanho]="16" /></span>
          <span class="col-curtidas col-comentarios"><app-icone nome="comentario" [tamanho]="16" /></span>
          @if (editavel()) { <span></span> }
        </div>
      }

      @for (p of posts(); track p.id; let i = $index) {
        @let estaTocando = tocandoId() === p.id;
        <div class="faixa" role="listitem" [class.tocando]="estaTocando" (dblclick)="tocar(i)">
          <button type="button" class="num" (click)="tocar(i)" [attr.aria-label]="(estaTocando ? 'Pausar ' : 'Tocar ') + p.titulo">
            @if (estaTocando) {
              <span class="eq"><i></i><i></i><i></i></span>
              <app-icone class="icone-hover" nome="pause" [tamanho]="16" />
            } @else {
              <span class="numero">{{ i + 1 }}</span>
              <app-icone class="icone-hover" nome="play" [tamanho]="16" />
            }
          </button>

          <a class="principal" [routerLink]="['/post', p.id]">
            <img [src]="api.midiaUrl(p.capa)" alt="" loading="lazy" />
            <span class="textos">
              <strong>{{ p.titulo }}</strong>
              @if (mostrarArtista()) {
                <small>{{ p.artista.nomeArtistico }} @if (p.artista.premium) { <app-selo-premium [tamanho]="13" /> }</small>
              }
            </span>
          </a>

          <span class="col-generos generos">{{ nomesGeneros(p) }}</span>
          <span class="col-curtidas curtidas">{{ p.totalCurtidas }}</span>
          <span class="col-curtidas col-comentarios curtidas">{{ p.totalComentarios }}</span>

          @if (editavel()) {
            <a class="editar" [routerLink]="['/post', p.id, 'editar']" title="Editar música" aria-label="Editar música">
              <app-icone nome="editar" [tamanho]="16" />
            </a>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .lista { display: grid; }
    .cabecalho, .faixa {
      display: grid; grid-template-columns: 40px minmax(0, 1fr) minmax(0, .6fr) 60px 60px; align-items: center; gap: 1rem;
      padding: .45rem 1rem;
    }
    :host(.editavel) .cabecalho, :host(.editavel) .faixa { grid-template-columns: 40px minmax(0, 1fr) minmax(0, .6fr) 60px 60px 36px; }
    .cabecalho {
      color: var(--muted); font-size: .78rem; font-weight: 600; letter-spacing: .06em; text-transform: uppercase;
      border-bottom: 1px solid var(--borda); margin-bottom: .5rem; padding-block: .6rem;
    }
    .faixa { border-radius: 8px; transition: background .12s; }
    .faixa:hover { background: rgba(255, 255, 255, .07); }
    .faixa.tocando { background: rgba(255, 59, 92, .1); }
    .faixa.tocando strong { color: var(--accent); }

    .num { display: grid; place-items: center; height: 40px; color: var(--muted); font-variant-numeric: tabular-nums; }
    .num .icone-hover { display: none; color: var(--texto); }
    .faixa:hover .num .numero, .faixa:hover .num .eq { display: none; }
    .faixa:hover .num .icone-hover { display: inline-flex; }

    .principal { display: flex; align-items: center; gap: .85rem; min-width: 0; text-decoration: none; color: inherit; }
    .principal img { width: 44px; height: 44px; border-radius: 6px; object-fit: cover; flex: none; background: var(--surface-2); }
    .textos { display: grid; min-width: 0; }
    .textos strong, .textos small, .generos { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .textos strong { font-weight: 700; }
    .principal:hover strong { text-decoration: underline; }
    .textos small, .generos, .curtidas { color: var(--muted); font-size: .88rem; }
    .col-curtidas { text-align: right; justify-self: end; display: inline-flex; }

    .editar { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; color: var(--muted); opacity: 0; transition: opacity .12s; }
    .faixa:hover .editar { opacity: 1; }
    .editar:hover { color: var(--texto); background: var(--surface-3); }

    .eq { display: inline-flex; align-items: flex-end; gap: 2px; height: 14px; }
    .eq i { width: 3px; height: 100%; border-radius: 2px; background: var(--accent); transform-origin: bottom; animation: eq .9s ease-in-out infinite; }
    .eq i:nth-child(2) { animation-delay: -.3s; }
    .eq i:nth-child(3) { animation-delay: -.6s; }
    @keyframes eq { 0%, 100% { transform: scaleY(.25); } 50% { transform: scaleY(1); } }

    @media (max-width: 640px) { .col-generos, .col-comentarios { display: none; } .cabecalho, .faixa { grid-template-columns: 32px minmax(0, 1fr) 48px !important; } }
  `,
  host: { '[class.editavel]': 'editavel()' },
})
export class PostLista implements OnDestroy {
  protected readonly api = inject(ApiService);

  readonly posts = input.required<Post[]>();
  readonly mostrarArtista = input(true);
  readonly editavel = input(false); // mostra o lápis de editar (estúdio do artista)

  protected readonly tocandoId = signal<string | null>(null);
  private readonly audio = new Audio();

  constructor() {
    this.audio.addEventListener('ended', () => this.tocandoId.set(null));
  }

  /** Toca/pausa a faixa da posição informada. Público para o botão grande de play da página. */
  tocar(indice: number): void {
    const post = this.posts()[indice];
    if (!post) return;
    if (this.tocandoId() === post.id) {
      this.audio.pause();
      this.tocandoId.set(null);
      return;
    }
    this.audio.src = this.api.midiaUrl(post.arquivoAudio) ?? '';
    this.audio.play().catch(() => this.tocandoId.set(null));
    this.tocandoId.set(post.id);
  }

  /** Está tocando alguma faixa desta lista? (para o botão grande alternar play/pause) */
  tocandoAlgo(): boolean {
    return this.tocandoId() !== null;
  }

  pausar(): void {
    this.audio.pause();
    this.tocandoId.set(null);
  }

  protected nomesGeneros(p: Post): string {
    return p.generos.map((g) => g.nome).join(', ');
  }

  ngOnDestroy(): void {
    this.audio.pause();
  }
}
