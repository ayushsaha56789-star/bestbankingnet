import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-accounts',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Accounts" [phase]="6" icon="landmark" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AccountsPage {}
