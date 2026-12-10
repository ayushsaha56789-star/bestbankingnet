import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-savings',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Savings & Goals" [phase]="7" icon="piggy-bank" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class SavingsPage {}
