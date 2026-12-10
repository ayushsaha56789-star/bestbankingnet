import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-analytics',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Analytics" [phase]="8" icon="chart-pie" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AnalyticsPage {}
