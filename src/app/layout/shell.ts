import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Placeholder shell — replaced by the full sidebar/top-bar layout in Phase 4. */
@Component({
  selector: 'nx-shell',
  imports: [RouterOutlet],
  template: `<main class="vt-page"><router-outlet /></main>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class Shell {}
