import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Amigo, Post, UsuarioPublico } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { mensagemDeErro } from '../../core/util/erros';
import { ListaPaginada } from '../../core/util/lista-paginada';
import { Avatar } from '../../shared/components/avatar';
import { Icone } from '../../shared/components/icone';
import { PostLista } from '../../shared/components/post-lista';

/** Perfil de outra pessoa: botão de amizade e, se forem amigos, as músicas que ela curtiu. */
@Component({
  selector: 'app-usuario-page',
  imports: [Avatar, Icone, PostLista],
  templateUrl: './usuario-page.html',
  styleUrl: './usuario-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuarioPage {
  protected readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly id = input.required<string>(); // parâmetro :id da rota

  protected readonly usuario = signal<UsuarioPublico | null>(null);
  protected readonly amizade = signal<Amigo | null>(null);
  protected readonly ocupado = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly curtidas = new ListaPaginada<Post>((p) => this.api.curtidasDoAmigo(this.id(), p));
  protected readonly primeiroNome = computed(() => this.usuario()?.nome.split(' ')[0] ?? '');

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => void this.carregar(id));
    });
  }

  private async carregar(id: string): Promise<void> {
    if (id === this.auth.usuario()?.id) {
      void this.router.navigateByUrl('/perfil'); // o próprio perfil tem tela própria
      return;
    }
    this.usuario.set(null);
    this.amizade.set(null);
    this.erro.set(null);
    try {
      const [usuario, amizade] = await Promise.all([
        firstValueFrom(this.api.usuarioPublico(id)),
        firstValueFrom(this.api.amizade(id)),
      ]);
      this.usuario.set(usuario);
      this.amizade.set(amizade);
      if (amizade.status === 'AMIGOS') void this.curtidas.recarregar();
    } catch (e) {
      this.erro.set(mensagemDeErro(e).geral);
    }
  }

  /** Adicionar, aceitar ou (com confirmação) desfazer/cancelar/recusar. */
  protected async adicionar(): Promise<void> {
    await this.executar(async () => {
      const a = await firstValueFrom(this.api.adicionarAmigo(this.id()));
      if (this.amizade()?.status === 'PEDIDO_RECEBIDO') this.auth.pedidosDeAmizade.update((n) => Math.max(0, n - 1));
      this.amizade.set(a);
      if (a.status === 'AMIGOS') void this.curtidas.recarregar();
    });
  }

  protected async remover(): Promise<void> {
    const a = this.amizade();
    if (a?.status === 'AMIGOS' && !confirm(`Desfazer a amizade com ${a.nome}?`)) return;
    await this.executar(async () => {
      await firstValueFrom(this.api.removerAmigo(this.id()));
      if (a?.status === 'PEDIDO_RECEBIDO') this.auth.pedidosDeAmizade.update((n) => Math.max(0, n - 1));
      this.amizade.update((x) => (x ? { ...x, status: 'NENHUM' } : x));
    });
  }

  private async executar(acao: () => Promise<void>): Promise<void> {
    this.ocupado.set(true);
    this.erro.set(null);
    try {
      await acao();
    } catch (e) {
      this.erro.set(mensagemDeErro(e).geral);
    } finally {
      this.ocupado.set(false);
    }
  }
}
