import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { mensagemDeErro } from '../../core/util/erros';
import { Icone } from '../../shared/components/icone';
import { SeloPremium } from '../../shared/components/selo-premium';

/** Apresenta o plano Premium para artistas. Assinatura de demonstração: nada é cobrado. */
@Component({
  selector: 'app-premium-page',
  imports: [RouterLink, DatePipe, Icone, SeloPremium],
  templateUrl: './premium-page.html',
  styleUrl: './premium-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PremiumPage {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  protected readonly enviando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected async assinar(): Promise<void> {
    await this.executar(async () => {
      this.auth.artista.set(await firstValueFrom(this.api.assinarPremium()));
      await this.router.navigateByUrl('/estudio/estatisticas');
    });
  }

  protected async cancelar(): Promise<void> {
    if (!confirm('Cancelar o Premium? O selo e as estatísticas detalhadas deixam de aparecer.')) return;
    await this.executar(async () => {
      this.auth.artista.set(await firstValueFrom(this.api.cancelarPremium()));
    });
  }

  private async executar(acao: () => Promise<void>): Promise<void> {
    this.enviando.set(true);
    this.erro.set(null);
    try {
      await acao();
    } catch (e) {
      this.erro.set(mensagemDeErro(e).geral);
    } finally {
      this.enviando.set(false);
    }
  }
}
