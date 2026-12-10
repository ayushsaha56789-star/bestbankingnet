import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-settings',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Settings" [phase]="9" icon="settings" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class SettingsPage {}
