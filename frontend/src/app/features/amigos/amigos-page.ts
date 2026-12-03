import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Amigo } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { mensagemDeErro } from '../../core/util/erros';
import { Avatar } from '../../shared/components/avatar';
import { Icone } from '../../shared/components/icone';

/** Buscar pessoas, responder pedidos de amizade e ver a lista de amigos. */
@Component({
  selector: 'app-amigos-page',
  imports: [FormsModule, RouterLink, Avatar, Icone],
  templateUrl: './amigos-page.html',
  styleUrl: './amigos-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AmigosPage {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  protected readonly busca = signal('');
  protected readonly resultados = signal<Amigo[] | null>(null); // null = ainda não buscou
  protected readonly buscando = signal(false);
  protected readonly amigos = signal<Amigo[]>([]);
  protected readonly pedidos = signal<Amigo[]>([]);
  protected readonly enviados = signal<Amigo[]>([]);
  protected readonly carregado = signal(false);
  protected readonly ocupado = signal<string | null>(null); // id do usuário com ação em andamento
  protected readonly erro = signal<string | null>(null);
  private espera?: ReturnType<typeof setTimeout>;

  constructor() {
    void this.carregarListas();
  }

  /** Busca enquanto digita (espera a pessoa parar por um instante). */
  protected digitar(texto: string): void {
    this.busca.set(texto);
    clearTimeout(this.espera);
    if (texto.trim().length < 2) {
      this.resultados.set(null);
      return;
    }
    this.espera = setTimeout(() => void this.buscar(), 300);
  }

  protected async buscar(): Promise<void> {
    const texto = this.busca().trim();
    if (texto.length < 2) return;
    this.buscando.set(true);
    try {
      const lista = await firstValueFrom(this.api.buscarPessoas(texto));
      if (texto === this.busca().trim()) this.resultados.set(lista);
    } catch (e) {
      this.erro.set(mensagemDeErro(e).geral);
    } finally {
      this.buscando.set(false);
    }
  }

  /** Adicionar, aceitar, cancelar, recusar ou desfazer, conforme a situação. */
  protected async adicionar(pessoa: Amigo): Promise<void> {
    await this.executar(pessoa.id, async () => {
      const atualizado = await firstValueFrom(this.api.adicionarAmigo(pessoa.id));
      this.atualizarResultado(atualizado);
    });
  }

  protected async remover(pessoa: Amigo): Promise<void> {
    if (pessoa.status === 'AMIGOS' && !confirm(`Desfazer a amizade com ${pessoa.nome}?`)) return;
    await this.executar(pessoa.id, async () => {
      await firstValueFrom(this.api.removerAmigo(pessoa.id));
      this.atualizarResultado({ ...pessoa, status: 'NENHUM' });
    });
  }

  private async executar(id: string, acao: () => Promise<void>): Promise<void> {
    this.ocupado.set(id);
    this.erro.set(null);
    try {
      await acao();
      await this.carregarListas();
    } catch (e) {
      this.erro.set(mensagemDeErro(e).geral);
    } finally {
      this.ocupado.set(null);
    }
  }

  private atualizarResultado(pessoa: Amigo): void {
    this.resultados.update((l) => l?.map((r) => (r.id === pessoa.id ? pessoa : r)) ?? null);
  }

  private async carregarListas(): Promise<void> {
    try {
      const [amigos, pedidos, enviados] = await Promise.all([
        firstValueFrom(this.api.amigos()),
        firstValueFrom(this.api.pedidosDeAmizade()),
        firstValueFrom(this.api.pedidosEnviados()),
      ]);
      this.amigos.set(amigos);
      this.pedidos.set(pedidos);
      this.auth.pedidosDeAmizade.set(pedidos.length);
      this.enviados.set(enviados);
    } catch (e) {
      this.erro.set(mensagemDeErro(e).geral);
    } finally {
      this.carregado.set(true);
    }
  }
}
