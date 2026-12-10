import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from './storage.service';

export type ChecklistId = 'profile' | 'upi' | 'transfer' | 'card' | 'goal' | 'assistant';

export interface ChecklistItem {
  id: ChecklistId;
  title: string;
  description: string;
  icon: string;
  link: string;
}

export interface TourStep {
  /** Matches an element's `data-tour` attribute. */
  target: string;
  title: string;
  body: string;
  placement?: 'top' | 'bottom' | 'left' | 'right';
}

interface OnboardingState {
  welcomeDone: boolean;
  tourDone: boolean;
  tourStep: number;
  checklist: Partial<Record<ChecklistId, boolean>>;
  checklistDismissed: boolean;
  tipsSeen: string[];
}

const INITIAL: OnboardingState = {
  welcomeDone: false,
  tourDone: false,
  tourStep: 0,
  checklist: {},
  checklistDismissed: false,
  tipsSeen: [],
};

export const CHECKLIST: ChecklistItem[] = [
  { id: 'profile', title: 'Review your profile', description: 'Confirm your contact details and nominee.', icon: 'user-round', link: '/app/settings' },
  { id: 'upi', title: 'Get your UPI ID', description: 'Find your UPI ID and QR code to receive money.', icon: 'scan-line', link: '/app/upi' },
  { id: 'transfer', title: 'Send your first transfer', description: 'Follow the guided transfer in 4 simple steps.', icon: 'send', link: '/app/transfers' },
  { id: 'card', title: 'Set your card controls', description: 'Choose where your cards can be used.', icon: 'credit-card', link: '/app/cards' },
  { id: 'goal', title: 'Add money to a savings goal', description: 'Put aside money for something you want.', icon: 'piggy-bank', link: '/app/savings' },
  { id: 'assistant', title: 'Ask Nexa AI a question', description: 'Get instant answers about your money.', icon: 'sparkles', link: '/app/assistant' },
];

export const TOUR: TourStep[] = [
  { target: 'balance', title: 'Your money at a glance', body: 'This is your total balance across savings and salary accounts. Tap the eye icon to hide amounts when someone is looking over your shoulder.', placement: 'bottom' },
  { target: 'quick-actions', title: 'Quick actions', body: 'Send money, pay with UPI, scan a QR code or pay bills in one tap — the things you do most, always here.', placement: 'bottom' },
  { target: 'nav', title: 'Everything in one place', body: 'Use the menu to move between accounts, payments, cards, savings and analytics.', placement: 'right' },
  { target: 'search', title: 'Find anything fast', body: 'Search pages, transactions and help articles. Press Ctrl + K from anywhere.', placement: 'bottom' },
  { target: 'notifications', title: 'Stay in the loop', body: 'Credits, bill reminders and security alerts appear here in real time.', placement: 'bottom' },
  { target: 'checklist', title: 'Your getting-started checklist', body: 'Complete these steps to set up your account. We’ll tick them off automatically as you go.', placement: 'top' },
  { target: 'assistant', title: 'Meet Nexa AI', body: 'Ask about your spending, upcoming bills, or how to do anything in the app. Your help center is one click away too.', placement: 'right' },
];

@Injectable({ providedIn: 'root' })
export class OnboardingService {
  private readonly router = inject(Router);
  readonly state = inject(StorageService).persisted<OnboardingState>('onboarding', INITIAL);

  /** Whether the spotlight tour is currently visible. */
  readonly tourActive = signal(false);
  readonly welcomeOpen = signal(false);

  readonly steps = TOUR;
  readonly currentStep = computed(() => this.steps[this.state().tourStep] ?? null);
  readonly checklistDone = computed(() => CHECKLIST.filter((c) => this.state().checklist[c.id]).length);
  readonly checklistProgress = computed(() => Math.round((this.checklistDone() / CHECKLIST.length) * 100));
  readonly showChecklist = computed(() => !this.state().checklistDismissed && this.checklistDone() < CHECKLIST.length);

  /** Called by the shell after login: shows the welcome flow or resumes an unfinished tour. */
  maybeStart(): void {
    const s = this.state();
    if (!s.welcomeDone) {
      setTimeout(() => this.welcomeOpen.set(true), 600);
    } else if (!s.tourDone && s.tourStep > 0) {
      setTimeout(() => this.tourActive.set(true), 800);
    }
  }

  completeWelcome(startTour: boolean): void {
    this.patch({ welcomeDone: true });
    this.welcomeOpen.set(false);
    if (startTour) this.startTour();
    else this.patch({ tourDone: true });
  }

  async startTour(): Promise<void> {
    this.patch({ tourStep: 0, tourDone: false });
    if (!this.router.url.startsWith('/app/dashboard')) {
      await this.router.navigateByUrl('/app/dashboard');
    }
    setTimeout(() => this.tourActive.set(true), 450);
  }

  next(): void {
    const i = this.state().tourStep + 1;
    if (i >= this.steps.length) this.endTour();
    else this.patch({ tourStep: i });
  }

  prev(): void {
    this.patch({ tourStep: Math.max(0, this.state().tourStep - 1) });
  }

  goTo(i: number): void {
    this.patch({ tourStep: i });
  }

  endTour(): void {
    this.tourActive.set(false);
    this.patch({ tourDone: true, tourStep: 0 });
  }

  complete(id: ChecklistId): void {
    if (this.state().checklist[id]) return;
    this.patch({ checklist: { ...this.state().checklist, [id]: true } });
  }

  dismissChecklist(): void {
    this.patch({ checklistDismissed: true });
  }

  seeTip(id: string): void {
    if (!this.state().tipsSeen.includes(id)) this.patch({ tipsSeen: [...this.state().tipsSeen, id] });
  }

  reset(): void {
    this.state.set(INITIAL);
    this.welcomeOpen.set(true);
  }

  private patch(p: Partial<OnboardingState>): void {
    this.state.update((s) => ({ ...s, ...p }));
  }
}
