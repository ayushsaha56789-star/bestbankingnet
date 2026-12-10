import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-bills',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Bill Payments" [phase]="6" icon="receipt" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class BillsPage {}
