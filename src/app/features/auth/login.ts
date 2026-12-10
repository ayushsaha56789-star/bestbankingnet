import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, DEMO_CREDENTIALS } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { BankCardVisual } from '../../shared/ui/bank-card';
import { Icon } from '../../shared/ui/icon';
import { Modal } from '../../shared/ui/modal';
import { OtpInput } from '../../shared/ui/otp-input';
import { AuthShell } from './auth-shell';
import { ART_CARDS, isEmail, maskEmail } from './auth-utils';

type Step = 'credentials' | 'otp';

const RESEND_SECONDS = 30;

@Component({
  selector: 'nx-login',
  imports: [RouterLink, AuthShell, Icon, OtpInput, Modal, BankCardVisual],
  templateUrl: './login.html',
  styleUrl: './auth.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly cards = ART_CARDS;
  protected readonly demo = DEMO_CREDENTIALS;

  protected readonly step = signal<Step>('credentials');
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly remember = signal(true);
  protected readonly showPassword = signal(false);
  protected readonly touched = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected readonly emailError = computed(() => {
    const v = this.email().trim();
    if (!v) return 'Enter your email address';
    return isEmail(v) ? '' : 'That doesn’t look like a valid email';
  });
  protected readonly passwordError = computed(() => (this.password() ? '' : 'Enter your password'));
  protected readonly maskedEmail = computed(() => maskEmail(this.email()));

  // OTP step
  protected readonly otp = signal('');
  protected readonly otpInvalid = signal(false);
  protected readonly resendIn = signal(RESEND_SECONDS);
  private timer?: ReturnType<typeof setInterval>;
  private readonly otpRef = viewChild(OtpInput);

  // Forgot password
  protected readonly forgotOpen = signal(false);
  protected readonly resetEmail = signal('');
  protected readonly resetSent = signal(false);
  protected readonly resetBusy = signal(false);
  protected readonly resetTouched = signal(false);
  protected readonly resetError = computed(() => (isEmail(this.resetEmail().trim()) ? '' : 'Enter a valid email address'));

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    const email = this.route.snapshot.queryParamMap.get('email');
    if (email) this.email.set(email);
  }

  protected useDemo(): void {
    this.email.set(this.demo.email);
    this.password.set(this.demo.password);
    this.error.set('');
    this.toast.info('Demo details filled in', 'Press “Continue” to sign in as Aarav.');
  }

  protected async submit(): Promise<void> {
    this.touched.set(true);
    this.error.set('');
    if (this.emailError() || this.passwordError()) return;
    this.busy.set(true);
    try {
      await this.auth.verifyCredentials(this.email(), this.password());
      this.step.set('otp');
      this.otp.set('');
      this.startResendTimer();
    } catch (e) {
      this.error.set((e as Error).message);
    } finally {
      this.busy.set(false);
    }
  }

  protected async verify(code = this.otp()): Promise<void> {
    if (code.length < 6 || this.busy()) return;
    this.busy.set(true);
    this.otpInvalid.set(false);
    try {
      await this.auth.completeLogin(this.email(), code);
      clearInterval(this.timer);
      this.toast.success(`Welcome back, ${this.auth.session()?.name.split(' ')[0] ?? 'there'}!`, 'You’re signed in securely.');
      const next = this.route.snapshot.queryParamMap.get('next');
      await this.router.navigateByUrl(next && next.startsWith('/app') ? next : '/app/dashboard');
    } catch (e) {
      this.error.set((e as Error).message);
      this.otpInvalid.set(true);
      setTimeout(() => {
        this.otpInvalid.set(false);
        this.otpRef()?.clear();
      }, 420);
    } finally {
      this.busy.set(false);
    }
  }

  protected fillDemoOtp(): void {
    this.otp.set(this.demo.otp);
    this.verify(this.demo.otp);
  }

  protected resend(): void {
    if (this.resendIn() > 0) return;
    this.otpRef()?.clear();
    this.error.set('');
    this.startResendTimer();
    this.toast.success('New code sent', `We sent a fresh code to ${this.maskedEmail()}.`);
  }

  protected back(): void {
    clearInterval(this.timer);
    this.error.set('');
    this.step.set('credentials');
  }

  private startResendTimer(): void {
    clearInterval(this.timer);
    this.resendIn.set(RESEND_SECONDS);
    this.timer = setInterval(() => {
      this.resendIn.update((s) => Math.max(0, s - 1));
      if (this.resendIn() === 0) clearInterval(this.timer);
    }, 1000);
  }

  protected openForgot(): void {
    this.resetEmail.set(this.email());
    this.resetSent.set(false);
    this.resetTouched.set(false);
    this.forgotOpen.set(true);
  }

  protected async sendReset(): Promise<void> {
    this.resetTouched.set(true);
    if (this.resetError()) return;
    this.resetBusy.set(true);
    await new Promise((r) => setTimeout(r, 900));
    this.resetBusy.set(false);
    this.resetSent.set(true);
  }

  protected onInput(sig: { set(v: string): void }, e: Event): void {
    sig.set((e.target as HTMLInputElement).value);
    this.error.set('');
  }
}
