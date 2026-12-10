import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-landing',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="NexaBank" [phase]="3" icon="sparkles" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class LandingPage {}
