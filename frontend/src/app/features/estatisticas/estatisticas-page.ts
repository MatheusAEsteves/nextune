import { DecimalPipe, PercentPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Estatisticas } from '../../core/models/api.models';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { mensagemDeErro } from '../../core/util/erros';
import { SeloPremium } from '../../shared/components/selo-premium';

/** Painel de estatísticas detalhadas do artista Premium. */
@Component({
  selector: 'app-estatisticas-page',
  imports: [RouterLink, DecimalPipe, PercentPipe, SeloPremium],
  templateUrl: './estatisticas-page.html',
  styleUrl: './estatisticas-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstatisticasPage {
  protected readonly api = inject(ApiService);
  protected readonly auth = inject(AuthService);

  protected readonly dados = signal<Estatisticas | null>(null);
  protected readonly erro = signal<string | null>(null);

  /** Maior valor do gráfico (para a altura das barras); mínimo 1 para não dividir por zero. */
  protected readonly maximoDia = computed(() =>
    Math.max(1, ...(this.dados()?.ultimosDias.map((d) => d.visualizacoes) ?? [])),
  );

  constructor() {
    // carrega quando souber que é artista Premium (o perfil de artista chega depois do login)
    effect(() => {
      if (this.auth.artista()?.premium) untracked(() => void this.carregar());
    });
  }

  private async carregar(): Promise<void> {
    try {
      this.dados.set(await firstValueFrom(this.api.estatisticas()));
    } catch (e) {
      this.erro.set(mensagemDeErro(e).geral);
    }
  }

  /** "2026-12-03" -> "03/12" */
  protected diaCurto(dia: string): string {
    const [, mes, d] = dia.split('-');
    return `${d}/${mes}`;
  }

  protected segundos(valor: number): string {
    return `${Math.round(valor)}s`;
  }
}
