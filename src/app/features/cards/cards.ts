import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-cards',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Cards" [phase]="7" icon="credit-card" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class CardsPage {}
