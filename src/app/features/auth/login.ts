import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-login',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Log in" [phase]="3" icon="log-in" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class LoginPage {}
