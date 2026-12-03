import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Avatar } from '../../shared/components/avatar';
import { Icone } from '../../shared/components/icone';
import { Logo } from '../../shared/components/logo';

/** Estrutura das telas logadas: barra lateral + conteúdo. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icone, Avatar, Logo],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);

  constructor() {
    this.contarPedidos();
    // a cada troca de tela confere de novo (ex.: depois de aceitar um pedido)
    inject(Router).events.pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.contarPedidos());
  }

  private contarPedidos(): void {
    this.api.pedidosDeAmizade().subscribe({ next: (lista) => this.auth.pedidosDeAmizade.set(lista.length), error: () => {} });
  }

  protected sair(): void {
    this.auth.sair();
  }
}
