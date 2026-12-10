import { DOCUMENT, Injectable, Pipe, PipeTransform, effect, inject } from '@angular/core';
import { StorageService } from './storage.service';

export type Lang = 'en' | 'hi';

export const LANGUAGES: { code: Lang; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
];

const DICT: Record<string, { en: string; hi: string }> = {
  'nav.overview': { en: 'Overview', hi: 'अवलोकन' },
  'nav.payments': { en: 'Payments', hi: 'भुगतान' },
  'nav.products': { en: 'Products', hi: 'उत्पाद' },
  'nav.support': { en: 'Support', hi: 'सहायता' },
  'nav.dashboard': { en: 'Dashboard', hi: 'डैशबोर्ड' },
  'nav.accounts': { en: 'Accounts', hi: 'खाते' },
  'nav.analytics': { en: 'Analytics', hi: 'विश्लेषण' },
  'nav.transfers': { en: 'Transfers', hi: 'ट्रांसफ़र' },
  'nav.upi': { en: 'UPI', hi: 'यूपीआई' },
  'nav.bills': { en: 'Bill Payments', hi: 'बिल भुगतान' },
  'nav.cards': { en: 'Cards', hi: 'कार्ड' },
  'nav.savings': { en: 'Savings & Goals', hi: 'बचत और लक्ष्य' },
  'nav.assistant': { en: 'Nexa AI', hi: 'नेक्सा AI' },
  'nav.help': { en: 'Help Center', hi: 'सहायता केंद्र' },
  'nav.settings': { en: 'Settings', hi: 'सेटिंग्स' },
  'nav.home': { en: 'Home', hi: 'होम' },
  'nav.pay': { en: 'Pay', hi: 'भुगतान' },
  'nav.insights': { en: 'Insights', hi: 'जानकारी' },
  'nav.more': { en: 'More', hi: 'और' },

  'greet.morning': { en: 'Good morning', hi: 'सुप्रभात' },
  'greet.afternoon': { en: 'Good afternoon', hi: 'नमस्कार' },
  'greet.evening': { en: 'Good evening', hi: 'शुभ संध्या' },

  'dash.totalBalance': { en: 'Total balance', hi: 'कुल शेष राशि' },
  'dash.income': { en: 'Income', hi: 'आय' },
  'dash.expenses': { en: 'Expenses', hi: 'ख़र्च' },
  'dash.savings': { en: 'Saved this month', hi: 'इस माह की बचत' },
  'dash.cashflow': { en: 'Cash flow', hi: 'नकदी प्रवाह' },
  'dash.spending': { en: 'Spending by category', hi: 'श्रेणी अनुसार ख़र्च' },
  'dash.recent': { en: 'Recent transactions', hi: 'हाल के लेन-देन' },
  'dash.upcoming': { en: 'Upcoming bills', hi: 'आगामी बिल' },
  'dash.goals': { en: 'Savings goals', hi: 'बचत लक्ष्य' },
  'dash.quick': { en: 'Quick actions', hi: 'त्वरित कार्य' },

  'action.send': { en: 'Send money', hi: 'पैसे भेजें' },
  'action.upi': { en: 'Pay UPI', hi: 'UPI भुगतान' },
  'action.scan': { en: 'Scan QR', hi: 'QR स्कैन' },
  'action.bills': { en: 'Pay bills', hi: 'बिल भरें' },
  'action.addMoney': { en: 'Add money', hi: 'पैसे जोड़ें' },
  'action.cards': { en: 'Cards', hi: 'कार्ड' },
  'action.viewAll': { en: 'View all', hi: 'सभी देखें' },

  'common.search': { en: 'Search anything…', hi: 'कुछ भी खोजें…' },
  'common.notifications': { en: 'Notifications', hi: 'सूचनाएँ' },
  'common.markAllRead': { en: 'Mark all read', hi: 'सभी पढ़ा हुआ' },
  'common.profile': { en: 'Profile', hi: 'प्रोफ़ाइल' },
  'common.logout': { en: 'Log out', hi: 'लॉग आउट' },
  'common.tour': { en: 'Take the tour', hi: 'टूर शुरू करें' },
  'common.theme': { en: 'Theme', hi: 'थीम' },
  'common.language': { en: 'Language', hi: 'भाषा' },
  'common.continue': { en: 'Continue', hi: 'जारी रखें' },
  'common.back': { en: 'Back', hi: 'वापस' },
  'common.cancel': { en: 'Cancel', hi: 'रद्द करें' },
  'common.done': { en: 'Done', hi: 'पूर्ण' },
  'common.skip': { en: 'Skip', hi: 'छोड़ें' },
  'common.next': { en: 'Next', hi: 'आगे' },
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly doc = inject(DOCUMENT);
  readonly lang = inject(StorageService).persisted<Lang>('lang', 'en');

  constructor() {
    effect(() => this.doc.documentElement.setAttribute('lang', this.lang()));
  }

  t(key: string): string {
    const entry = DICT[key];
    return entry ? entry[this.lang()] : key;
  }
}

/**
 * `{{ 'nav.dashboard' | t }}` — impure so it re-evaluates; the signal read
 * inside `t()` also makes the template re-render when the language changes.
 */
@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);
  transform(key: string): string {
    return this.i18n.t(key);
  }
}
