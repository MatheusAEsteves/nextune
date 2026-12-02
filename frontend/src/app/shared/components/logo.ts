import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let proximoId = 0;

/** Símbolo do Nextune: a letra "N" desenhada com barras de equalizador. Uso: <app-logo [tamanho]="36" /> */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: inline-flex; flex: none;' },
  template: `
    <svg viewBox="0 0 64 64" [attr.width]="tamanho()" [attr.height]="tamanho()" aria-hidden="true">
      <defs>
        <linearGradient [attr.id]="gradiente" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#ff3b5c" />
          <stop offset="1" stop-color="#ff6b3d" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" [attr.fill]="'url(#' + gradiente + ')'" />
      <rect x="11" y="14" width="7" height="36" rx="3.5" fill="#fff" />
      <rect x="20.5" y="16" width="6" height="16" rx="3" fill="#fff" />
      <rect x="29" y="24" width="6" height="16" rx="3" fill="#fff" />
      <rect x="37.5" y="32" width="6" height="16" rx="3" fill="#fff" />
      <rect x="46" y="14" width="7" height="36" rx="3.5" fill="#fff" />
    </svg>
  `,
})
export class Logo {
  readonly tamanho = input(36);
  // id único para o gradiente não conflitar quando há mais de um logo na tela
  protected readonly gradiente = 'logo-gradiente-' + proximoId++;
}
