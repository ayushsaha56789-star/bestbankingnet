import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-dashboard',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Dashboard" [phase]="5" icon="layout-dashboard" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DashboardPage {}
