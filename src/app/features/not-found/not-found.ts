import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoon } from '../../shared/ui/coming-soon';

@Component({
  selector: 'nx-not-found',
  imports: [ComingSoon],
  template: `<nx-coming-soon title="Page not found" [phase]="10" icon="circle-help" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class NotFoundPage {}
