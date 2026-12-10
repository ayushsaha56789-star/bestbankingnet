import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from './icon';

/** Temporary placeholder for routes whose page is scheduled in a later phase. */
@Component({
  selector: 'nx-coming-soon',
  imports: [RouterLink, Icon],
  template: `
    <div class="wrap anim-fade-up">
      <span class="icon-tile lg solid"><nx-icon [name]="icon()" [size]="26" /></span>
      <span class="badge brand">Phase {{ phase() }}</span>
      <h1 class="h2">{{ title() }}</h1>
      <p class="muted">This screen is scheduled for Phase {{ phase() }} of the NexaBank build plan.</p>
      <div class="row actions">
        <ng-content />
        <a class="btn btn-secondary" routerLink="/">Back to home</a>
      </div>
    </div>
  `,
  styles: `
    .wrap {
      min-height: 70vh;
      display: grid;
      place-content: center;
      justify-items: center;
      gap: 14px;
      text-align: center;
      padding: 40px 20px;
    }
    .actions {
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 6px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComingSoon {
  readonly title = input.required<string>();
  readonly phase = input.required<number>();
  readonly icon = input('rocket');
}
