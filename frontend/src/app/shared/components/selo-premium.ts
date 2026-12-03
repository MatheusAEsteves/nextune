import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Selo de artista Premium verificado (check branco num círculo com o gradiente do app). */
@Component({
  selector: 'app-selo-premium',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'img', 'aria-label': 'Artista Premium verificado', title: 'Artista Premium verificado' },
  template: `
    <svg viewBox="0 0 24 24" [attr.width]="tamanho()" [attr.height]="tamanho()" aria-hidden="true">
      <path fill="url(#selo-premium-gradiente)"
            d="M12 1.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3.1 1 3-2.6 1.9-1 3-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3-1-3.1 2.6-1.9 1-3 3.2.1z" />
      <path d="M7.5 12.2l3 3 6-6.2" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      <defs>
        <linearGradient id="selo-premium-gradiente" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#ff3b5c" /><stop offset="1" stop-color="#ff8a3d" />
        </linearGradient>
      </defs>
    </svg>
  `,
  styles: `:host { display: inline-flex; flex: none; vertical-align: middle; }`,
})
export class SeloPremium {
  readonly tamanho = input(18);
}
