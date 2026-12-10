import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-transfers',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Transfers" [phase]="6" icon="send" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class TransfersPage {}
