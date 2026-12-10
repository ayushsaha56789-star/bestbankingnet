import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-help',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Help Center" [phase]="9" icon="life-buoy" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class HelpPage {}
