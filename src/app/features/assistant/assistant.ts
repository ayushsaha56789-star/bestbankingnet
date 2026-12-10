import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-assistant',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Nexa AI" [phase]="8" icon="sparkles" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AssistantPage {}
