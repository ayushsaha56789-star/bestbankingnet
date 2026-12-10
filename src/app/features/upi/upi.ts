import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-upi',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="UPI" [phase]="6" icon="scan-line" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class UpiPage {}
