import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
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

  protected sair(): void {
    this.auth.sair();
  }
}
