import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, DEMO_CREDENTIALS } from '../../core/services/auth.service';
import { Icon } from './icon';

/** Temporary one-click sign-in to the demo account, used until the Phase 3 login screens exist. */
@Component({
  selector: 'nx-demo-entry',
  imports: [Icon],
  template: `
    <button class="btn btn-primary" (click)="enter()" [disabled]="busy()">
      @if (busy()) {
        <span class="spinner"></span> Signing in…
      } @else {
        <nx-icon name="log-in" [size]="17" /> Enter the demo
      }
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoEntry {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly busy = signal(false);

  protected async enter(): Promise<void> {
    this.busy.set(true);
    await this.auth.completeLogin(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.otp);
    await this.router.navigateByUrl('/app/dashboard');
  }
}
