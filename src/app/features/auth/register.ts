import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-register',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Open an account" [phase]="3" icon="user-plus" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class RegisterPage {}
